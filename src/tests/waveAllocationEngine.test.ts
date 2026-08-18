import { describe, it, expect } from 'vitest';
import { runWaveAllocation } from '../services/waveAllocationEngine';
import { CustomerOrder } from '../types/order';
import { InventorySKU } from '../types/inventory';

describe('Wave Allocation Engine - FIFO vs Priority Urgency', () => {
  
  const mockSkus: InventorySKU[] = [
    {
      id: 'sku-a',
      sku: 'SKU-A',
      name: 'Item A',
      category: 'Consumer Electronics',
      zone: 'ZONE-A',
      binLocation: 'A-01-01',
      currentStock: 50,
      reservedStock: 0,
      availableStock: 50,
      reorderPoint: 20,
      safetyStock: 10,
      maxCapacity: 100,
      unitCost: 50,
      unitPrice: 100,
      status: 'HEALTHY',
      supplierName: 'Sup A',
      supplierLeadDays: 2,
    }
  ];

  const mockOrders: CustomerOrder[] = [
    {
      id: 'ord-earlier-low',
      orderNumber: 'ORD-EARLY-LOW',
      customerName: 'Small Retailer',
      customerTier: 'STANDARD',
      priority: 'LOW',
      status: 'PENDING',
      items: [{ skuId: 'sku-a', skuCode: 'SKU-A', name: 'Item A', quantity: 40, unitPrice: 100, allocatedUnits: 0, isShortage: false }],
      totalAmount: 4000,
      orderDate: '2026-08-18T06:00:00Z', // Earlier
      slaDeadline: '2026-08-20T18:00:00Z',
      shippingCarrier: 'Standard Ground',
      destinationCity: 'City A',
      atRisk: false,
    },
    {
      id: 'ord-later-vip',
      orderNumber: 'ORD-LATE-VIP',
      customerName: 'Enterprise VIP Corp',
      customerTier: 'ENTERPRISE_VIP',
      priority: 'CRITICAL',
      status: 'PENDING',
      items: [{ skuId: 'sku-a', skuCode: 'SKU-A', name: 'Item A', quantity: 40, unitPrice: 100, allocatedUnits: 0, isShortage: false }],
      totalAmount: 4000,
      orderDate: '2026-08-18T08:00:00Z', // Later
      slaDeadline: '2026-08-18T16:00:00Z', // Imminent SLA
      shippingCarrier: 'FedEx Express',
      destinationCity: 'City B',
      atRisk: false,
    }
  ];

  it('FIFO should allocate scarce 50 units to the earlier order first', () => {
    const { updatedOrders, result } = runWaveAllocation(mockOrders, mockSkus, 'FIFO');

    expect(result.algorithm).toBe('FIFO');
    expect(result.totalUnitsAllocated).toBe(50);

    const earlyOrder = updatedOrders.find(o => o.id === 'ord-earlier-low');
    const vipOrder = updatedOrders.find(o => o.id === 'ord-later-vip');

    // Early order gets all 40 requested units
    expect(earlyOrder?.items[0].allocatedUnits).toBe(40);
    expect(earlyOrder?.status).toBe('ALLOCATED');

    // Later VIP order only gets remaining 10 units and suffers shortage
    expect(vipOrder?.items[0].allocatedUnits).toBe(10);
    expect(vipOrder?.items[0].isShortage).toBe(true);
    expect(vipOrder?.status).toBe('DELAYED');
  });

  it('PRIORITY_URGENCY should prioritize Enterprise VIP order despite later placement', () => {
    const { updatedOrders, result } = runWaveAllocation(mockOrders, mockSkus, 'PRIORITY_URGENCY');

    expect(result.algorithm).toBe('PRIORITY_URGENCY');
    expect(result.totalUnitsAllocated).toBe(50);

    const earlyOrder = updatedOrders.find(o => o.id === 'ord-earlier-low');
    const vipOrder = updatedOrders.find(o => o.id === 'ord-later-vip');

    // VIP order gets full 40 units allocated first!
    expect(vipOrder?.items[0].allocatedUnits).toBe(40);
    expect(vipOrder?.status).toBe('ALLOCATED');
    expect(vipOrder?.atRisk).toBe(false);

    // Lower priority order gets remaining 10 units
    expect(earlyOrder?.items[0].allocatedUnits).toBe(10);
    expect(earlyOrder?.items[0].isShortage).toBe(true);
  });

});
