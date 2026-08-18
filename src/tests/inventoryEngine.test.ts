import { describe, it, expect } from 'vitest';
import { 
  calculateSafetyStock, 
  calculateReorderPoint, 
  evaluateReorderTriggers, 
  applyStockAdjustment,
  validateZoneCompatibility 
} from '../services/inventoryEngine';
import { StockAdjustment } from '../types/inventory';
import { INITIAL_SKUS } from '../services/mockData';

describe('Inventory Engine - Safety Stock, Reorder Triggers & Zone Safety', () => {

  it('should calculate higher safety stock for critical VIP inventory', () => {
    const standardSafety = calculateSafetyStock(50, 4, false);
    const criticalSafety = calculateSafetyStock(50, 4, true);

    expect(criticalSafety).toBeGreaterThan(standardSafety);
    expect(criticalSafety).toBeGreaterThanOrEqual(10);
  });

  it('should calculate reorder point including lead time demand and safety stock', () => {
    const rop = calculateReorderPoint(20, 3, 25);
    expect(rop).toBe(20 * 3 + 25); // 85
  });

  it('should detect SKUs breaching reorder thresholds and suggest replenishment PO quantities', () => {
    const triggers = evaluateReorderTriggers(INITIAL_SKUS);
    expect(triggers.length).toBeGreaterThan(0);

    const criticalTrigger = triggers.find(t => t.sku === 'ELC-9021');
    expect(criticalTrigger).toBeDefined();
    expect(criticalTrigger?.isUrgent).toBe(true);
    expect(criticalTrigger?.suggestedReorderQuantity).toBeGreaterThan(0);
  });

  it('should apply valid stock adjustments and update available count and health status', () => {
    const targetSku = INITIAL_SKUS[2]; // IND-8829 (currentStock: 310, reserved: 140, max: 600)
    const adjustment: StockAdjustment = {
      skuId: targetSku.id,
      quantityDelta: +50,
      reasonCode: 'EMERGENCY_INBOUND',
      operator: 'Elena R.',
      timestamp: new Date().toISOString(),
    };

    const { updatedSku, costImpact, error } = applyStockAdjustment(targetSku, adjustment);
    expect(error).toBeUndefined();
    expect(updatedSku.currentStock).toBe(360);
    expect(updatedSku.availableStock).toBe(220);
    expect(costImpact).toBe(50 * targetSku.unitCost);
  });

  it('should reject adjustments resulting in negative inventory or exceeding max bin capacity', () => {
    const targetSku = INITIAL_SKUS[0]; // currentStock: 140, max: 500

    // Test negative inventory
    const negativeAdj: StockAdjustment = {
      skuId: targetSku.id,
      quantityDelta: -200,
      reasonCode: 'SCRAP_DAMAGE',
      operator: 'Elena R.',
      timestamp: new Date().toISOString(),
    };
    const negResult = applyStockAdjustment(targetSku, negativeAdj);
    expect(negResult.error).toContain('negative inventory');

    // Test overfill capacity
    const overfillAdj: StockAdjustment = {
      skuId: targetSku.id,
      quantityDelta: +500,
      reasonCode: 'EMERGENCY_INBOUND',
      operator: 'Elena R.',
      timestamp: new Date().toISOString(),
    };
    const overResult = applyStockAdjustment(targetSku, overfillAdj);
    expect(overResult.error).toContain('exceed bin max capacity');
  });

  it('should enforce strict zone compatibility for hazardous and perishable goods', () => {
    const hazmatSku = { isHazardous: true, category: 'Hazardous Chemicals' as const };
    const invalidPlacement = validateZoneCompatibility(hazmatSku, 'ZONE-A');
    expect(invalidPlacement.isValid).toBe(false);
    expect(invalidPlacement.reason).toContain('Zone D');

    const validPlacement = validateZoneCompatibility(hazmatSku, 'ZONE-D');
    expect(validPlacement.isValid).toBe(true);
  });

});
