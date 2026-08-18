export type CourierTier = 'STANDARD' | 'EXPRESS_AIR' | 'SAME_DAY';
export type AllocationMode = 'FIFO' | 'PRIORITY_URGENCY' | 'VIP_FIRST';

export interface SimulationParams {
  workforceIncreasePct: number; // 0 to 100%
  courierTier: CourierTier;
  stockPriorityMode: AllocationMode;
  overtimeHours: number; // 0 to 8
  flexColdChainEnabled: boolean;
  dockExpressLanes: number; // 1 to 4
}

export interface SimulationMetrics {
  throughputUnitsPerHour: number;
  delayedOrdersCount: number;
  slaCompliancePct: number;
  customerTrustIndex: number; // 0 to 100
  incrementalLaborCost: number;
  courierSurcharge: number;
  slaPenaltiesSaved: number;
  revenueProtected: number;
  netProfitDelta: number;
  roiRatio: number;
}

export interface ScenarioDiff {
  baseline: SimulationMetrics;
  simulated: SimulationMetrics;
  deltaThroughput: number;
  deltaDelayedOrders: number;
  deltaSlaCompliance: number;
  deltaTrustIndex: number;
  deltaNetProfit: number;
}
