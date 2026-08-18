import { describe, it, expect } from 'vitest';
import { 
  calculateLiveFinancials, 
  calculateCategoryMargins, 
  generateWaterfallData 
} from '../services/financialEngine';
import { INITIAL_ORDERS, INITIAL_SKUS, INITIAL_EXCEPTIONS } from '../services/mockData';

describe('Financial Intelligence & P&L Engine', () => {

  it('should correctly calculate Revenue, COGS, Logistics, Operational Losses, and Net Profit Margin', () => {
    const financials = calculateLiveFinancials(INITIAL_ORDERS, INITIAL_SKUS, INITIAL_EXCEPTIONS);

    expect(financials.revenueToday).toBeGreaterThan(150000);
    expect(financials.cogs).toBeGreaterThan(0);
    expect(financials.logisticsCost).toBeGreaterThan(0);
    expect(financials.operationalLosses).toBeGreaterThan(0);
    expect(financials.netProfit).toBe(
      financials.revenueToday - financials.cogs - financials.logisticsCost - financials.operationalLosses
    );
    expect(financials.netMarginPct).toBeGreaterThan(0);
  });

  it('should aggregate category profit margins accurately', () => {
    const categoryMargins = calculateCategoryMargins(INITIAL_ORDERS, INITIAL_SKUS);
    expect(categoryMargins.length).toBeGreaterThan(0);

    const pharmaCategory = categoryMargins.find(c => c.category === 'Perishables & Pharma');
    expect(pharmaCategory).toBeDefined();
    expect(pharmaCategory?.profit).toBeGreaterThan(0);
    expect(pharmaCategory?.marginPct).toBeGreaterThan(30);
  });

  it('should generate valid waterfall data containing all 5 P&L tiers', () => {
    const financials = calculateLiveFinancials(INITIAL_ORDERS, INITIAL_SKUS, INITIAL_EXCEPTIONS);
    const waterfall = generateWaterfallData(financials);

    expect(waterfall.length).toBe(5);
    expect(waterfall[0].name).toBe('Gross Revenue');
    expect(waterfall[4].name).toBe('Net Profit');
    expect(waterfall[0].amount).toBeGreaterThan(0);
    expect(waterfall[1].amount).toBeLessThan(0); // COGS is negative in waterfall
  });

});
