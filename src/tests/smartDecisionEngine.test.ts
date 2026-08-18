import { describe, it, expect } from 'vitest';
import { 
  calculateOrderPriorityScore, 
  detectWarehouseAnomalies, 
  executeAIRecommendation 
} from '../services/smartDecisionEngine';
import { CustomerOrder } from '../types/order';
import { 
  INITIAL_ORDERS, 
  INITIAL_SKUS, 
  INITIAL_DOCK_BAYS, 
  INITIAL_ZONES, 
  INITIAL_RECOMMENDATIONS, 
  INITIAL_FINANCIALS 
} from '../services/mockData';

describe('Smart Decision Engine - Urgency, Anomalies & 1-Click Resolution', () => {
  
  it('should score Enterprise VIP and Critical orders significantly higher than standard orders', () => {
    const vipOrder: CustomerOrder = {
      id: 'test-vip',
      orderNumber: 'ORD-VIP-01',
      customerName: 'Tier 1 Client',
      customerTier: 'ENTERPRISE_VIP',
      priority: 'CRITICAL',
      status: 'PENDING',
      items: [{ skuId: 'sku-001', skuCode: 'ELC-9021', name: 'Chip', quantity: 10, unitPrice: 300, allocatedUnits: 0, isShortage: true }],
      totalAmount: 30000,
      orderDate: new Date().toISOString(),
      slaDeadline: new Date(Date.now() + 1000 * 60 * 60).toISOString(), // 1 hour remaining
      shippingCarrier: 'FedEx Express',
      destinationCity: 'Austin, TX',
      atRisk: true,
    };

    const standardOrder: CustomerOrder = {
      id: 'test-std',
      orderNumber: 'ORD-STD-02',
      customerName: 'Standard Client',
      customerTier: 'STANDARD',
      priority: 'LOW',
      status: 'PENDING',
      items: [{ skuId: 'sku-004', skuCode: 'FMCG-102', name: 'Paper', quantity: 10, unitPrice: 20, allocatedUnits: 10, isShortage: false }],
      totalAmount: 200,
      orderDate: new Date().toISOString(),
      slaDeadline: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(), // 48 hours remaining
      shippingCarrier: 'Standard Ground',
      destinationCity: 'Chicago, IL',
      atRisk: false,
    };

    const vipScore = calculateOrderPriorityScore(vipOrder);
    const standardScore = calculateOrderPriorityScore(standardOrder);

    expect(vipScore).toBeGreaterThan(standardScore);
    expect(vipScore).toBeGreaterThan(1000);
    expect(standardScore).toBeLessThan(300);
  });

  it('should scan warehouse telemetry and automatically detect stockout, dock congestion, and thermal drift', () => {
    const { issues, recommendations } = detectWarehouseAnomalies(
      INITIAL_ORDERS,
      INITIAL_SKUS,
      INITIAL_DOCK_BAYS,
      INITIAL_ZONES
    );

    expect(issues.length).toBeGreaterThanOrEqual(2);
    expect(recommendations.length).toBeGreaterThanOrEqual(2);

    // Verify structured 3-question recommendations
    recommendations.forEach(rec => {
      expect(rec.whatIsWrong).toBeTruthy();
      expect(rec.whyItMatters).toBeTruthy();
      expect(rec.recommendedAction).toBeTruthy();
      expect(rec.expectedOutcome).toBeTruthy();
      expect(rec.confidenceScore).toBeGreaterThanOrEqual(90);
    });
  });

  it('should execute 1-click AI recommendation, reallocate stock, protect revenue, and reduce financial loss', () => {
    const targetRec = INITIAL_RECOMMENDATIONS[0]; // AUTO_REALLOCATE
    const { updatedOrders, updatedFinancials, result } = executeAIRecommendation(
      targetRec,
      INITIAL_ORDERS,
      INITIAL_SKUS,
      INITIAL_DOCK_BAYS,
      INITIAL_ZONES,
      INITIAL_FINANCIALS
    );

    expect(result.success).toBe(true);
    expect(result.revenueProtected).toBe(32800);

    // Verify target order was fulfilled and shortage cleared
    const updatedOrder = updatedOrders.find(o => o.id === targetRec.payload.targetOrderId);
    expect(updatedOrder?.status).toBe('ALLOCATED');
    expect(updatedOrder?.atRisk).toBe(false);
    expect(updatedOrder?.items[0].isShortage).toBe(false);

    // Verify financial loss was reclaimed
    expect(updatedFinancials.netProfit).toBeGreaterThan(INITIAL_FINANCIALS.netProfit);
  });

  it('should clear dock bay congestion when executing DOCK_CLEAR recommendation', () => {
    const dockRec = INITIAL_RECOMMENDATIONS[1]; // DOCK_CLEAR
    const { updatedBays, result } = executeAIRecommendation(
      dockRec,
      INITIAL_ORDERS,
      INITIAL_SKUS,
      INITIAL_DOCK_BAYS,
      INITIAL_ZONES,
      INITIAL_FINANCIALS
    );

    expect(result.success).toBe(true);
    const clearedBay = updatedBays.find(b => b.status === 'CONGESTED');
    expect(clearedBay).toBeUndefined(); // All congested bays resolved to loading
  });

});
