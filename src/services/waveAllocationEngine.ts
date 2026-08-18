import { CustomerOrder, WaveAllocationResult } from '../types/order';
import { InventorySKU } from '../types/inventory';
import { calculateOrderPriorityScore } from './smartDecisionEngine';

/**
 * Runs intelligent stock allocation wave
 */
export function runWaveAllocation(
  orders: CustomerOrder[],
  skus: InventorySKU[],
  algorithm: 'FIFO' | 'PRIORITY_URGENCY'
): {
  updatedOrders: CustomerOrder[];
  updatedSkus: InventorySKU[];
  result: WaveAllocationResult;
} {
  const waveId = `WAVE-${Date.now().toString().slice(-6)}`;
  const timestamp = new Date().toISOString();

  // Create mutable working copies of available stock
  const skuStockMap = new Map<string, { current: number; reserved: number; available: number }>();
  skus.forEach(s => {
    skuStockMap.set(s.id, {
      current: s.currentStock,
      reserved: 0, // Reset to re-allocate freshly in wave
      available: s.currentStock,
    });
  });

  // Filter pending / unfulfilled orders
  const candidateOrders = orders.filter(o => o.status !== 'SHIPPED');

  // Sort according to chosen algorithm
  const sortedOrders = [...candidateOrders].sort((a, b) => {
    if (algorithm === 'FIFO') {
      return new Date(a.orderDate).getTime() - new Date(b.orderDate).getTime();
    } else {
      // PRIORITY_URGENCY: Sort by priority weight score descending
      const scoreA = calculateOrderPriorityScore(a);
      const scoreB = calculateOrderPriorityScore(b);
      return scoreB - scoreA;
    }
  });

  let totalUnitsAllocated = 0;
  let totalShortageUnits = 0;
  let allocatedOrdersCount = 0;
  let shortageOrdersCount = 0;

  const affectedOrdersSummary: WaveAllocationResult['affectedOrders'] = [];

  const updatedOrders: CustomerOrder[] = sortedOrders.map(order => {
    let orderHasShortage = false;
    let orderTotalUnits = 0;
    let orderAllocatedUnits = 0;

    const updatedItems = order.items.map(item => {
      orderTotalUnits += item.quantity;
      const stockInfo = skuStockMap.get(item.skuId);

      if (!stockInfo || stockInfo.available <= 0) {
        orderHasShortage = true;
        totalShortageUnits += item.quantity;
        return {
          ...item,
          allocatedUnits: 0,
          isShortage: true,
        };
      }

      const canAllocate = Math.min(item.quantity, stockInfo.available);
      stockInfo.available -= canAllocate;
      stockInfo.reserved += canAllocate;
      orderAllocatedUnits += canAllocate;
      totalUnitsAllocated += canAllocate;

      const hasShortage = canAllocate < item.quantity;
      if (hasShortage) {
        orderHasShortage = true;
        totalShortageUnits += (item.quantity - canAllocate);
      }

      return {
        ...item,
        allocatedUnits: canAllocate,
        isShortage: hasShortage,
      };
    });

    const isFullyAllocated = orderAllocatedUnits === orderTotalUnits;
    if (isFullyAllocated) {
      allocatedOrdersCount++;
    } else {
      shortageOrdersCount++;
    }

    const allocationRatio = orderTotalUnits > 0 ? Number((orderAllocatedUnits / orderTotalUnits).toFixed(2)) : 0;

    affectedOrdersSummary.push({
      orderId: order.id,
      orderNumber: order.orderNumber,
      allocatedRatio: allocationRatio,
      hasShortage: orderHasShortage,
    });

    return {
      ...order,
      items: updatedItems,
      status: isFullyAllocated ? (order.status === 'PENDING' || order.status === 'DELAYED' ? 'ALLOCATED' : order.status) : 'DELAYED',
      allocatedWaveId: waveId,
      atRisk: orderHasShortage && (order.priority === 'CRITICAL' || order.priority === 'HIGH'),
    };
  });

  // Re-map updated SKU stock levels
  const updatedSkus: InventorySKU[] = skus.map(sku => {
    const stockInfo = skuStockMap.get(sku.id);
    if (!stockInfo) return sku;

    const availableStock = Math.max(0, stockInfo.available);
    let status = sku.status;
    if (availableStock === 0) status = 'OUT_OF_STOCK';
    else if (availableStock <= sku.safetyStock) status = 'CRITICAL';
    else if (availableStock <= sku.reorderPoint) status = 'LOW_STOCK';
    else status = 'HEALTHY';

    return {
      ...sku,
      reservedStock: stockInfo.reserved,
      availableStock: availableStock,
      status,
    };
  });

  const result: WaveAllocationResult = {
    waveId,
    timestamp,
    algorithm,
    allocatedOrdersCount,
    totalUnitsAllocated,
    shortageOrdersCount,
    totalShortageUnits,
    affectedOrders: affectedOrdersSummary,
  };

  return {
    updatedOrders,
    updatedSkus,
    result,
  };
}
