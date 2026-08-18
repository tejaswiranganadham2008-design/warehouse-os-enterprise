import { describe, it, expect } from 'vitest';
import { calculateSimulationMetrics, computeScenarioDiff, BASELINE_SIMULATION_PARAMS } from '../services/whatIfSimulatorEngine';
import { SimulationParams } from '../types/simulation';
import { INITIAL_ORDERS } from '../services/mockData';

describe('What-If Simulator - Multi-Variable Operations Modeling', () => {

  it('should calculate baseline metrics with 0% extra workforce', () => {
    const baseline = calculateSimulationMetrics(BASELINE_SIMULATION_PARAMS, 8, 3);
    expect(baseline.throughputUnitsPerHour).toBe(420);
    expect(baseline.incrementalLaborCost).toBe(0);
    expect(baseline.delayedOrdersCount).toBe(3);
  });

  it('should increase throughput and reduce delayed orders when scaling workforce by 50%', () => {
    const scaledParams: SimulationParams = {
      ...BASELINE_SIMULATION_PARAMS,
      workforceIncreasePct: 50,
      overtimeHours: 2,
    };

    const metrics = calculateSimulationMetrics(scaledParams, 8, 3);
    expect(metrics.throughputUnitsPerHour).toBeGreaterThan(420);
    expect(metrics.delayedOrdersCount).toBeLessThan(3);
    expect(metrics.slaCompliancePct).toBeGreaterThan(60);
    expect(metrics.incrementalLaborCost).toBeGreaterThan(0);
  });

  it('should compute positive net profit ROI delta when expedited couriers and priority allocation prevent SLA penalties', () => {
    const optimizedParams: SimulationParams = {
      workforceIncreasePct: 20,
      courierTier: 'EXPRESS_AIR',
      stockPriorityMode: 'PRIORITY_URGENCY',
      overtimeHours: 1,
      flexColdChainEnabled: true,
      dockExpressLanes: 2,
    };

    const diff = computeScenarioDiff(optimizedParams, INITIAL_ORDERS);

    expect(diff.deltaThroughput).toBeGreaterThan(0);
    expect(diff.deltaDelayedOrders).toBeLessThanOrEqual(0);
    expect(diff.deltaSlaCompliance).toBeGreaterThan(0);
    expect(diff.simulated.roiRatio).toBeGreaterThan(1.0);
    expect(diff.simulated.slaPenaltiesSaved).toBeGreaterThan(0);
  });

});
