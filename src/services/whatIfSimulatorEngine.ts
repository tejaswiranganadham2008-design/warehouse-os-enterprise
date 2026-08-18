import { SimulationParams, SimulationMetrics, ScenarioDiff } from '../types/simulation';
import { CustomerOrder } from '../types/order';

export const BASELINE_SIMULATION_PARAMS: SimulationParams = {
  workforceIncreasePct: 0,
  courierTier: 'STANDARD',
  stockPriorityMode: 'FIFO',
  overtimeHours: 0,
  flexColdChainEnabled: false,
  dockExpressLanes: 1,
};

/**
 * Computes simulation metrics given parameters and current order volume
 */
export function calculateSimulationMetrics(
  params: SimulationParams,
  ordersCount: number = 8,
  baseDelayedCount: number = 3
): SimulationMetrics {
  // Baseline constants
  const baseThroughput = 420; // units/hr
  const baseStaffCount = 20;
  const baseHourlyRate = 28;
  const overtimeHourlyRate = 42;

  // 1. Throughput calculation
  const workforceFactor = 1 + (params.workforceIncreasePct / 100) * 0.85;
  const dockLanesFactor = 1 + (params.dockExpressLanes - 1) * 0.08;
  const flexZoneBonus = params.flexColdChainEnabled ? 25 : 0;
  const throughputUnitsPerHour = Math.round(baseThroughput * workforceFactor * dockLanesFactor + flexZoneBonus);

  // 2. Delayed Orders Calculation
  let delayReduction = 0;
  // Workforce effect: reduces delays
  delayReduction += (params.workforceIncreasePct / 100) * 1.5;
  // Overtime effect
  delayReduction += params.overtimeHours * 0.3;
  // Courier speed effect
  if (params.courierTier === 'EXPRESS_AIR') delayReduction += 1.2;
  if (params.courierTier === 'SAME_DAY') delayReduction += 2.0;
  // Priority allocation effect
  if (params.stockPriorityMode === 'PRIORITY_URGENCY' || params.stockPriorityMode === 'VIP_FIRST') {
    delayReduction += 0.8;
  }

  const delayedOrdersCount = Math.max(0, Math.round(baseDelayedCount - delayReduction));

  // 3. SLA Compliance %
  const onTimeOrders = Math.max(0, ordersCount - delayedOrdersCount);
  const slaCompliancePct = Number(((onTimeOrders / Math.max(1, ordersCount)) * 100).toFixed(1));

  // 4. Customer Trust Index (0-100)
  let trustIndex = 72;
  trustIndex += (slaCompliancePct - 62.5) * 0.8;
  if (params.courierTier === 'EXPRESS_AIR') trustIndex += 6;
  if (params.courierTier === 'SAME_DAY') trustIndex += 10;
  if (params.stockPriorityMode === 'VIP_FIRST') trustIndex += 5;
  const customerTrustIndex = Math.min(100, Math.max(10, Math.round(trustIndex)));

  // 5. Incremental Costs
  const additionalWorkers = Math.round(baseStaffCount * (params.workforceIncreasePct / 100));
  const regularLaborCost = additionalWorkers * baseHourlyRate * 8; // 8hr shift
  const overtimeLaborCost = (baseStaffCount + additionalWorkers) * overtimeHourlyRate * params.overtimeHours;
  const incrementalLaborCost = regularLaborCost + overtimeLaborCost;

  // Courier Surcharges
  let courierSurchargePerOrder = 0;
  if (params.courierTier === 'EXPRESS_AIR') courierSurchargePerOrder = 24;
  if (params.courierTier === 'SAME_DAY') courierSurchargePerOrder = 55;
  const courierSurcharge = ordersCount * courierSurchargePerOrder;

  // 6. Savings & Revenue Protected
  const delayedPrevented = Math.max(0, baseDelayedCount - delayedOrdersCount);
  const slaPenaltiesSaved = delayedPrevented * 5000; // $5k avg contractual penalty saved per critical order
  const revenueProtected = delayedPrevented * 24000;

  // 7. Net Profit Delta & ROI
  const totalCost = incrementalLaborCost + courierSurcharge;
  const netProfitDelta = slaPenaltiesSaved - totalCost;
  const totalBenefit = slaPenaltiesSaved + revenueProtected * 0.15;
  const roiRatio = Number((totalBenefit / Math.max(1, totalCost)).toFixed(2));

  return {
    throughputUnitsPerHour,
    delayedOrdersCount,
    slaCompliancePct,
    customerTrustIndex,
    incrementalLaborCost,
    courierSurcharge,
    slaPenaltiesSaved,
    revenueProtected,
    netProfitDelta,
    roiRatio,
  };
}

/**
 * Computes comparative diff between Baseline and Simulated scenario
 */
export function computeScenarioDiff(
  simulatedParams: SimulationParams,
  orders: CustomerOrder[] = []
): ScenarioDiff {
  const totalOrders = orders.length > 0 ? orders.length : 8;
  const baseDelayed = orders.filter(o => o.status === 'DELAYED' || o.atRisk).length || 3;

  const baseline = calculateSimulationMetrics(BASELINE_SIMULATION_PARAMS, totalOrders, baseDelayed);
  const simulated = calculateSimulationMetrics(simulatedParams, totalOrders, baseDelayed);

  return {
    baseline,
    simulated,
    deltaThroughput: simulated.throughputUnitsPerHour - baseline.throughputUnitsPerHour,
    deltaDelayedOrders: simulated.delayedOrdersCount - baseline.delayedOrdersCount,
    deltaSlaCompliance: Number((simulated.slaCompliancePct - baseline.slaCompliancePct).toFixed(1)),
    deltaTrustIndex: simulated.customerTrustIndex - baseline.customerTrustIndex,
    deltaNetProfit: simulated.netProfitDelta,
  };
}
