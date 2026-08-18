import { InventorySKU, StockAdjustment, ReorderTriggerResult, StockHealthStatus } from '../types/inventory';

/**
 * Calculates safety stock using standard formula:
 * Safety Stock = Z * sqrt(LeadTime * VarianceDailyDemand + (AvgDailyDemand)^2 * VarianceLeadTime)
 * Simplified heuristic for enterprise simulation:
 */
export function calculateSafetyStock(avgDailyDemand: number, leadDays: number, isCriticalItem: boolean): number {
  const serviceFactor = isCriticalItem ? 2.33 : 1.65; // 99% vs 95% service level
  const leadTimeStdDev = 1.2;
  const demandStdDev = avgDailyDemand * 0.25;

  const safetyStock = Math.ceil(
    serviceFactor * Math.sqrt(leadDays * Math.pow(demandStdDev, 2) + Math.pow(avgDailyDemand, 2) * Math.pow(leadTimeStdDev, 2))
  );

  return Math.max(10, safetyStock);
}

/**
 * Computes dynamic reorder point:
 * ROP = (Avg Daily Demand * Lead Time Days) + Safety Stock
 */
export function calculateReorderPoint(avgDailyDemand: number, leadDays: number, safetyStock: number): number {
  return Math.ceil(avgDailyDemand * leadDays + safetyStock);
}

/**
 * Scans inventory and identifies all SKUs needing replenishment
 */
export function evaluateReorderTriggers(skus: InventorySKU[]): ReorderTriggerResult[] {
  const triggers: ReorderTriggerResult[] = [];

  for (const sku of skus) {
    if (sku.availableStock <= sku.reorderPoint) {
      const deficit = sku.maxCapacity - (sku.currentStock);
      const suggestedQty = Math.max(sku.safetyStock * 2, deficit > 0 ? deficit : sku.reorderPoint * 2);
      const isUrgent = sku.availableStock <= sku.safetyStock;

      triggers.push({
        skuId: sku.id,
        sku: sku.sku,
        name: sku.name,
        currentAvailable: sku.availableStock,
        reorderPoint: sku.reorderPoint,
        suggestedReorderQuantity: suggestedQty,
        estimatedCost: suggestedQty * sku.unitCost,
        supplier: sku.supplierName,
        leadDays: sku.supplierLeadDays,
        isUrgent,
      });
    }
  }

  return triggers.sort((a, b) => (b.isUrgent ? 1 : 0) - (a.isUrgent ? 1 : 0));
}

/**
 * Validates and applies stock adjustment
 */
export function applyStockAdjustment(
  sku: InventorySKU,
  adjustment: StockAdjustment
): { updatedSku: InventorySKU; costImpact: number; error?: string } {
  const newCurrentStock = sku.currentStock + adjustment.quantityDelta;

  if (newCurrentStock < 0) {
    return {
      updatedSku: sku,
      costImpact: 0,
      error: `Adjustment would result in negative inventory (${newCurrentStock} units). Cannot adjust below zero.`
    };
  }

  if (newCurrentStock > sku.maxCapacity) {
    return {
      updatedSku: sku,
      costImpact: 0,
      error: `Adjustment would exceed bin max capacity of ${sku.maxCapacity} units (attempted: ${newCurrentStock}).`
    };
  }

  const newAvailableStock = Math.max(0, newCurrentStock - sku.reservedStock);
  let newStatus: StockHealthStatus = 'HEALTHY';

  if (newAvailableStock === 0) {
    newStatus = 'OUT_OF_STOCK';
  } else if (newAvailableStock <= sku.safetyStock) {
    newStatus = 'CRITICAL';
  } else if (newAvailableStock <= sku.reorderPoint) {
    newStatus = 'LOW_STOCK';
  } else if (newCurrentStock >= sku.maxCapacity * 0.95) {
    newStatus = 'OVERSTOCK';
  }

  const updatedSku: InventorySKU = {
    ...sku,
    currentStock: newCurrentStock,
    availableStock: newAvailableStock,
    status: newStatus,
  };

  const costImpact = adjustment.quantityDelta * sku.unitCost;

  return {
    updatedSku,
    costImpact,
  };
}

/**
 * Validates zone placement rules (e.g., Hazardous items must be in Zone D, Cold items in Zone C)
 */
export function validateZoneCompatibility(sku: Partial<InventorySKU>, targetZone: string): { isValid: boolean; reason?: string } {
  if (sku.isHazardous && targetZone !== 'ZONE-D') {
    return {
      isValid: false,
      reason: 'Hazardous chemicals must be assigned exclusively to Zone D (High Security Vault).'
    };
  }

  if (sku.category === 'Perishables & Pharma' && targetZone !== 'ZONE-C') {
    return {
      isValid: false,
      reason: 'Perishable and pharmaceutical products require Zone C cold-chain environmental controls.'
    };
  }

  return { isValid: true };
}
