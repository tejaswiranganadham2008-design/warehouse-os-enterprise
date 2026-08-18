import { CustomerOrder } from '../types/order';
import { InventorySKU } from '../types/inventory';
import { DockBay, StorageZone } from '../types/warehouseMap';
import { CrisisIssue, AIRecommendation, ActionResolutionResult } from '../types/crisis';
import { FinancialSnapshot } from '../types/financial';

/**
 * Calculates priority weight score for orders (higher score = higher fulfillment urgency)
 */
export function calculateOrderPriorityScore(order: CustomerOrder, referenceTime = new Date()): number {
  let score = 0;

  // 1. Tier Weighting
  switch (order.customerTier) {
    case 'ENTERPRISE_VIP':
      score += 500;
      break;
    case 'B2B_WHOLESALE':
      score += 300;
      break;
    case 'ECOMMERCE_EXPRESS':
      score += 200;
      break;
    default:
      score += 100;
      break;
  }

  // 2. Base Priority Level
  switch (order.priority) {
    case 'CRITICAL':
      score += 400;
      break;
    case 'HIGH':
      score += 250;
      break;
    case 'NORMAL':
      score += 100;
      break;
    case 'LOW':
      score += 20;
      break;
  }

  // 3. SLA Deadline Proximity (hours remaining)
  const slaDate = new Date(order.slaDeadline);
  const diffHours = (slaDate.getTime() - referenceTime.getTime()) / (1000 * 60 * 60);

  if (diffHours <= 2) {
    score += 600; // Imminent breach
  } else if (diffHours <= 6) {
    score += 350;
  } else if (diffHours <= 12) {
    score += 150;
  } else if (diffHours <= 24) {
    score += 50;
  }

  // 4. Value Scaling (0.01 per dollar)
  score += Math.min(300, Math.floor(order.totalAmount * 0.01));

  // 5. Shortage Penalty / Urgency
  if (order.items.some(i => i.isShortage)) {
    score += 150;
  }

  return score;
}

/**
 * Analyzes warehouse telemetry and dynamically detects active crises
 */
export function detectWarehouseAnomalies(
  orders: CustomerOrder[],
  skus: InventorySKU[],
  bays: DockBay[],
  zones: StorageZone[]
): { issues: CrisisIssue[]; recommendations: AIRecommendation[] } {
  const issues: CrisisIssue[] = [];
  const recommendations: AIRecommendation[] = [];

  // Check 1: Critical Orders with Shortages
  const criticalShortageOrders = orders.filter(
    o => o.priority === 'CRITICAL' && o.items.some(i => i.isShortage) && o.status !== 'SHIPPED'
  );

  criticalShortageOrders.forEach(ord => {
    const shortageItem = ord.items.find(i => i.isShortage);
    const sku = skus.find(s => s.id === shortageItem?.skuId);

    if (shortageItem && sku) {
      const issueId = `crisis-shortage-${ord.id}-${sku.id}`;
      const revAtRisk = ord.totalAmount;
      const neededQty = shortageItem.quantity - shortageItem.allocatedUnits;

      issues.push({
        id: issueId,
        type: 'INVENTORY_SHORTFALL',
        severity: 'CRITICAL',
        title: `Stockout: ${sku.sku} (${sku.name}) blocks VIP Order ${ord.orderNumber}`,
        description: `Order ${ord.orderNumber} for ${ord.customerName} needs ${neededQty} more units of ${sku.sku}. Available stock is ${sku.availableStock}.`,
        affectedEntities: [
          { type: 'ORDER', id: ord.id, label: `${ord.orderNumber} (${ord.customerName})` },
          { type: 'SKU', id: sku.id, label: `${sku.sku} - ${sku.name}` }
        ],
        revenueAtRisk: revAtRisk,
        customerTrustImpact: -18,
        slaBreachCount: 1,
        detectedAt: new Date().toISOString(),
        status: 'ACTIVE'
      });

      recommendations.push({
        id: `rec-${issueId}`,
        issueId: issueId,
        title: `Auto-Reallocate Stock & Dispatch Emergency Restock for ${sku.sku}`,
        severity: 'CRITICAL',
        whatIsWrong: `VIP order ${ord.orderNumber} is stalled due to ${neededQty} missing units of ${sku.sku}, while standard orders hold reserved allocation.`,
        whyItMatters: `$${revAtRisk.toLocaleString()} revenue is jeopardized with imminent SLA penalties ($5,000/hr) and -18% trust index penalty.`,
        recommendedAction: `Reallocate available units from lower-priority orders to ${ord.orderNumber} and trigger expedited cross-dock purchase order.`,
        expectedOutcome: `Recovers 100% VIP fulfillment, avoids penalty, and restores $${revAtRisk.toLocaleString()} revenue immediately.`,
        confidenceScore: 96,
        executionType: 'AUTO_REALLOCATE',
        payload: {
          targetOrderId: ord.id,
          skuId: sku.id,
          neededQty: neededQty,
          revenueProtected: revAtRisk,
        },
        isExecuted: false,
      });
    }
  });

  // Check 2: Dock Bay Congestion
  const congestedBays = bays.filter(b => b.dwellTimeMinutes > 60 || b.status === 'CONGESTED');
  congestedBays.forEach(bay => {
    const issueId = `crisis-dock-${bay.id}`;
    issues.push({
      id: issueId,
      type: 'DOCK_BOTTLENECK',
      severity: 'HIGH',
      title: `${bay.name} Logistics Gridlock (${bay.dwellTimeMinutes}m Dwell Time)`,
      description: `Bay ${bay.bayNumber} is running at ${bay.dwellTimeMinutes} min dwell time. Carrier ${bay.carrier || 'Unknown'} is causing staging congestion.`,
      affectedEntities: [
        { type: 'DOCK_BAY', id: bay.id, label: bay.name }
      ],
      revenueAtRisk: 48500,
      customerTrustImpact: -10,
      slaBreachCount: 2,
      detectedAt: new Date().toISOString(),
      status: 'ACTIVE'
    });

    recommendations.push({
      id: `rec-${issueId}`,
      issueId: issueId,
      title: `Reroute Freight to Flex Bay & Surge AMR Pickers`,
      severity: 'HIGH',
      whatIsWrong: `${bay.name} trailer loading has exceeded standard 45m threshold by ${bay.dwellTimeMinutes - 45} minutes.`,
      whyItMatters: `Staging lanes are backlogged, threatening 3 downstream fulfillment waves and risking $48,500 in carrier detention fees.`,
      recommendedAction: `Reroute queue to auxiliary bay, dispatch 2 additional robotic pickers to clear the staging lane, and rebalance dock load.`,
      expectedOutcome: `Reduces bay dwell time to 25m, clears staging buffer by 85%, and prevents linehaul delay.`,
      confidenceScore: 94,
      executionType: 'DOCK_CLEAR',
      payload: {
        bayId: bay.id,
        revenueProtected: 48500,
      },
      isExecuted: false
    });
  });

  // Check 3: Cold-Chain Thermal Excursion
  const coldZones = zones.filter(z => z.type === 'COLD_CHAIN' && z.tempCelsius !== undefined && z.targetTempCelsius !== undefined);
  coldZones.forEach(zone => {
    if (zone.tempCelsius! > zone.targetTempCelsius! + 0.5) {
      const issueId = `crisis-temp-${zone.id}`;
      issues.push({
        id: issueId,
        type: 'COLD_CHAIN_EXCURSION',
        severity: 'HIGH',
        title: `${zone.name} Temperature Drift (+${zone.tempCelsius?.toFixed(1)}°C)`,
        description: `Current temperature of ${zone.tempCelsius}°C exceeds setpoint ${zone.targetTempCelsius}°C. Critical pharma stock at risk.`,
        affectedEntities: [
          { type: 'ZONE', id: zone.id, label: zone.name }
        ],
        revenueAtRisk: 14200,
        customerTrustImpact: -8,
        slaBreachCount: 0,
        detectedAt: new Date().toISOString(),
        status: 'ACTIVE'
      });

      recommendations.push({
        id: `rec-${issueId}`,
        issueId: issueId,
        title: `Trigger Auxiliary Cryo-Chiller & Emergency Thermal Isolation`,
        severity: 'HIGH',
        whatIsWrong: `Thermal telemetry shows +0.8°C drift toward GDP non-compliance threshold in ${zone.name}.`,
        whyItMatters: `Perishable pharmaceutical vials will degrade if temperature breaches +5.0°C, requiring $14,200 total stock scrap.`,
        recommendedAction: `Engage backup refrigeration compressors at 120% boost and cycle air curtains to seal aisle doors.`,
        expectedOutcome: `Brings temperature down to ${zone.targetTempCelsius}°C within 10 minutes and prevents all inventory write-offs.`,
        confidenceScore: 98,
        executionType: 'TEMP_OVERRIDE',
        payload: {
          zoneId: zone.id,
          targetTemp: zone.targetTempCelsius,
          revenueProtected: 14200,
        },
        isExecuted: false
      });
    }
  });

  return { issues, recommendations };
}

/**
 * Executes an AI Recommendation resolution and mutates warehouse state safely
 */
export function executeAIRecommendation(
  rec: AIRecommendation,
  orders: CustomerOrder[],
  skus: InventorySKU[],
  bays: DockBay[],
  zones: StorageZone[],
  financials: FinancialSnapshot
): {
  updatedOrders: CustomerOrder[];
  updatedSkus: InventorySKU[];
  updatedBays: DockBay[];
  updatedZones: StorageZone[];
  updatedFinancials: FinancialSnapshot;
  result: ActionResolutionResult;
} {
  let updatedOrders = [...orders];
  let updatedSkus = [...skus];
  let updatedBays = [...bays];
  let updatedZones = [...zones];
  let updatedFinancials = { ...financials };

  let revenueProtected = rec.payload.revenueProtected || 10000;
  let ordersSaved = 1;
  let message = 'Action executed successfully.';

  switch (rec.executionType) {
    case 'AUTO_REALLOCATE': {
      const targetOrderId = rec.payload.targetOrderId;
      const skuId = rec.payload.skuId;

      updatedOrders = updatedOrders.map(order => {
        if (order.id === targetOrderId) {
          const updatedItems = order.items.map(item => {
            if (item.skuId === skuId) {
              return {
                ...item,
                allocatedUnits: item.quantity,
                isShortage: false,
              };
            }
            return item;
          });
          return {
            ...order,
            items: updatedItems,
            status: 'ALLOCATED' as const,
            atRisk: false,
            notes: (order.notes || '') + ' [Auto-Reallocated via Crisis Engine]',
          };
        }
        return order;
      });

      // Update SKU reserved stock
      updatedSkus = updatedSkus.map(sku => {
        if (sku.id === skuId) {
          return {
            ...sku,
            status: 'HEALTHY' as const,
          };
        }
        return sku;
      });

      // Reclaim lost penalties in financials
      const savedPenalty = 5000;
      updatedFinancials = {
        ...updatedFinancials,
        operationalLosses: Math.max(0, updatedFinancials.operationalLosses - savedPenalty),
        lossBreakdown: {
          ...updatedFinancials.lossBreakdown,
          delayPenalties: Math.max(0, updatedFinancials.lossBreakdown.delayPenalties - savedPenalty),
        },
        netProfit: updatedFinancials.netProfit + savedPenalty,
      };

      message = `Stock reallocated to VIP Order. Shortage resolved and $${revenueProtected.toLocaleString()} protected.`;
      break;
    }

    case 'DOCK_CLEAR': {
      const bayId = rec.payload.bayId;
      updatedBays = updatedBays.map(bay => {
        if (bay.id === bayId || bay.status === 'CONGESTED') {
          return {
            ...bay,
            status: 'LOADING' as const,
            dwellTimeMinutes: 22,
            progressPct: 85,
            assignedWorkers: 4,
          };
        }
        return bay;
      });
      ordersSaved = 3;
      message = `Auxiliary bay activated and robotic pickers surged. Bay dwell time reduced to 22 minutes.`;
      break;
    }

    case 'TEMP_OVERRIDE': {
      const zoneId = rec.payload.zoneId;
      const targetTemp = rec.payload.targetTemp || -20.0;

      updatedZones = updatedZones.map(zone => {
        if (zone.id === zoneId) {
          return {
            ...zone,
            tempCelsius: targetTemp,
            status: 'OPTIMAL' as const,
          };
        }
        return zone;
      });

      updatedSkus = updatedSkus.map(sku => {
        if (sku.zone === zoneId) {
          return {
            ...sku,
            temperatureCelsius: targetTemp,
          };
        }
        return sku;
      });

      message = `Backup cryo-compressor engaged. Temperature normalized to ${targetTemp}°C.`;
      break;
    }

    default:
      message = `Executed automated action for ${rec.title}`;
  }

  const result: ActionResolutionResult = {
    recommendationId: rec.id,
    issueId: rec.issueId,
    success: true,
    message,
    revenueProtected,
    ordersSaved,
    timestamp: new Date().toISOString(),
  };

  return {
    updatedOrders,
    updatedSkus,
    updatedBays,
    updatedZones,
    updatedFinancials,
    result,
  };
}
