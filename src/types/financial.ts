export interface LossBreakdown {
  damagedScrap: number;
  delayPenalties: number;
  rushCourierFees: number;
  wrongPickCosts: number;
}

export interface FinancialSnapshot {
  revenueToday: number;
  projectedGrossRevenue: number;
  cogs: number;
  logisticsCost: number;
  operationalLosses: number;
  lossBreakdown: LossBreakdown;
  netProfit: number;
  netMarginPct: number;
}

export interface HourlyFinancialPoint {
  hour: string;
  revenue: number;
  cogs: number;
  logistics: number;
  losses: number;
  netProfit: number;
  cumulativeProfit: number;
}

export interface CategoryMargin {
  category: string;
  revenue: number;
  cost: number;
  profit: number;
  marginPct: number;
}
