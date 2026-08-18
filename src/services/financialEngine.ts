import { CustomerOrder } from '../types/order';
import { InventorySKU } from '../types/inventory';
import { ExceptionTicket } from '../types/exception';
import { FinancialSnapshot, LossBreakdown, CategoryMargin } from '../types/financial';

/**
 * Recomputes dynamic warehouse P&L and operational loss intelligence
 */
export function calculateLiveFinancials(
  orders: CustomerOrder[],
  skus: InventorySKU[],
  exceptions: ExceptionTicket[],
  baseLogisticsCost: number = 26800
): FinancialSnapshot {
  // 1. Revenue Today (orders placed and in fulfillment)
  const revenueToday = orders.reduce((sum, order) => sum + order.totalAmount, 0);
  const projectedGrossRevenue = Math.round(revenueToday * 1.38);

  // 2. COGS (Cost of Goods Sold)
  const skuCostMap = new Map<string, number>();
  skus.forEach(s => skuCostMap.set(s.id, s.unitCost));

  let cogs = 0;
  orders.forEach(order => {
    order.items.forEach(item => {
      const unitCost = skuCostMap.get(item.skuId) || item.unitPrice * 0.55;
      cogs += (item.allocatedUnits || item.quantity) * unitCost;
    });
  });

  // 3. Operational Losses Breakdown
  const lossBreakdown: LossBreakdown = {
    damagedScrap: 0,
    delayPenalties: 0,
    rushCourierFees: 0,
    wrongPickCosts: 0,
  };

  exceptions.forEach(exc => {
    if (exc.status !== 'RESOLVED') {
      switch (exc.type) {
        case 'DAMAGED_ITEM':
          lossBreakdown.damagedScrap += exc.financialImpact;
          break;
        case 'DELAYED_CARRIER':
          lossBreakdown.delayPenalties += exc.financialImpact;
          break;
        case 'INCORRECT_PICK':
          lossBreakdown.wrongPickCosts += exc.financialImpact;
          break;
        case 'MISSING_STOCK':
        case 'TEMP_EXCURSION':
          lossBreakdown.damagedScrap += exc.financialImpact;
          break;
      }
    }
  });

  // Check delayed VIP orders for SLA breach penalty
  orders.forEach(order => {
    if (order.status === 'DELAYED' && order.priority === 'CRITICAL') {
      lossBreakdown.delayPenalties += 5000;
    }
  });

  const operationalLosses = 
    lossBreakdown.damagedScrap + 
    lossBreakdown.delayPenalties + 
    lossBreakdown.rushCourierFees + 
    lossBreakdown.wrongPickCosts;

  // 4. Logistics & Warehousing cost
  const logisticsCost = baseLogisticsCost + (orders.filter(o => o.shippingCarrier === 'FedEx Express').length * 120);

  // 5. Net Profit & Margin
  const netProfit = revenueToday - cogs - logisticsCost - operationalLosses;
  const netMarginPct = revenueToday > 0 ? Number(((netProfit / revenueToday) * 100).toFixed(2)) : 0;

  return {
    revenueToday,
    projectedGrossRevenue,
    cogs: Math.round(cogs),
    logisticsCost: Math.round(logisticsCost),
    operationalLosses,
    lossBreakdown,
    netProfit: Math.round(netProfit),
    netMarginPct,
  };
}

/**
 * Calculates category-level profit margin breakdown
 */
export function calculateCategoryMargins(orders: CustomerOrder[], skus: InventorySKU[]): CategoryMargin[] {
  const categoryData = new Map<string, { revenue: number; cost: number }>();
  const skuMap = new Map<string, InventorySKU>();
  skus.forEach(s => skuMap.set(s.id, s));

  orders.forEach(order => {
    order.items.forEach(item => {
      const sku = skuMap.get(item.skuId);
      const category = sku?.category || 'General';
      const current = categoryData.get(category) || { revenue: 0, cost: 0 };
      const itemRev = item.quantity * item.unitPrice;
      const itemCost = item.quantity * (sku?.unitCost || item.unitPrice * 0.5);

      categoryData.set(category, {
        revenue: current.revenue + itemRev,
        cost: current.cost + itemCost,
      });
    });
  });

  const results: CategoryMargin[] = [];
  categoryData.forEach((data, category) => {
    const profit = data.revenue - data.cost;
    const marginPct = data.revenue > 0 ? Number(((profit / data.revenue) * 100).toFixed(1)) : 0;
    results.push({
      category,
      revenue: data.revenue,
      cost: data.cost,
      profit,
      marginPct,
    });
  });

  return results.sort((a, b) => b.revenue - a.revenue);
}

/**
 * Generates dynamic waterfall data for P&L visualizer
 */
export function generateWaterfallData(financials: FinancialSnapshot) {
  return [
    { name: 'Gross Revenue', amount: financials.revenueToday, fill: '#3b82f6' },
    { name: 'COGS', amount: -financials.cogs, fill: '#ef4444' },
    { name: 'Logistics', amount: -financials.logisticsCost, fill: '#f59e0b' },
    { name: 'Losses & Penalties', amount: -financials.operationalLosses, fill: '#ec4899' },
    { name: 'Net Profit', amount: financials.netProfit, fill: '#10b981' },
  ];
}
