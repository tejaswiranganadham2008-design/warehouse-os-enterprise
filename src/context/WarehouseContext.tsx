import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { InventorySKU, StockAdjustment } from '../types/inventory';
import { CustomerOrder, WaveAllocationResult } from '../types/order';
import { CrisisIssue, AIRecommendation, ActionResolutionResult } from '../types/crisis';
import { DockBay, StorageZone, PickerEntity } from '../types/warehouseMap';
import { ExceptionTicket, NewExceptionInput } from '../types/exception';
import { AuditLogEntry } from '../types/audit';
import { FinancialSnapshot } from '../types/financial';
import { SimulationParams, ScenarioDiff } from '../types/simulation';

import {
  INITIAL_SKUS,
  INITIAL_ORDERS,
  INITIAL_CRISIS_ISSUES,
  INITIAL_RECOMMENDATIONS,
  INITIAL_DOCK_BAYS,
  INITIAL_ZONES,
  INITIAL_PICKERS,
  INITIAL_EXCEPTIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_FINANCIALS,
} from '../services/mockData';

import { executeAIRecommendation } from '../services/smartDecisionEngine';
import { applyStockAdjustment } from '../services/inventoryEngine';
import { runWaveAllocation as executeWave } from '../services/waveAllocationEngine';
import { calculateLiveFinancials } from '../services/financialEngine';
import { computeScenarioDiff, BASELINE_SIMULATION_PARAMS } from '../services/whatIfSimulatorEngine';
import { createExceptionTicket, resolveExceptionTicket } from '../services/exceptionEngine';

export type NavigationTab = 
  | 'command-center'
  | 'crisis-center'
  | 'what-if-simulator'
  | 'profit-monitor'
  | 'floor-map'
  | 'inventory'
  | 'orders'
  | 'exceptions'
  | 'audit-logs';

interface WarehouseContextType {
  // Navigation & Settings
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  highContrastMode: boolean;
  setHighContrastMode: (val: boolean | ((prev: boolean) => boolean)) => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean | ((prev: boolean) => boolean)) => void;
  liveAnnouncement: string;
  setLiveAnnouncement: (msg: string) => void;

  // Domain State
  skus: InventorySKU[];
  orders: CustomerOrder[];
  crisisIssues: CrisisIssue[];
  recommendations: AIRecommendation[];
  dockBays: DockBay[];
  zones: StorageZone[];
  pickers: PickerEntity[];
  exceptions: ExceptionTicket[];
  auditLogs: AuditLogEntry[];
  financials: FinancialSnapshot;

  // Simulation State
  simulationParams: SimulationParams;
  simulationDiff: ScenarioDiff;
  updateSimulationParams: (params: Partial<SimulationParams>) => void;
  commitSimulationToLive: () => void;

  // Actions
  adjustStock: (adjustment: StockAdjustment) => { success: boolean; message: string };
  triggerReorder: (skuId: string, quantity: number) => { success: boolean; message: string };
  runWaveAllocation: (algorithm: 'FIFO' | 'PRIORITY_URGENCY') => WaveAllocationResult;
  executeRecommendation: (recId: string) => ActionResolutionResult | null;
  dismissCrisisIssue: (issueId: string) => void;
  logException: (input: NewExceptionInput) => { success: boolean; message: string };
  resolveException: (ticketId: string, resolutionAction: string) => { success: boolean; message: string };
  resetToMockData: () => void;
}

const WarehouseContext = createContext<WarehouseContextType | undefined>(undefined);

export const WarehouseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<NavigationTab>('command-center');
  const [highContrastMode, setHighContrastMode] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('WarehouseOS operational system online. 3 active anomalies monitored.');

  // Domain state
  const [skus, setSkus] = useState<InventorySKU[]>(INITIAL_SKUS);
  const [orders, setOrders] = useState<CustomerOrder[]>(INITIAL_ORDERS);
  const [crisisIssues, setCrisisIssues] = useState<CrisisIssue[]>(INITIAL_CRISIS_ISSUES);
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>(INITIAL_RECOMMENDATIONS);
  const [dockBays, setDockBays] = useState<DockBay[]>(INITIAL_DOCK_BAYS);
  const [zones, setZones] = useState<StorageZone[]>(INITIAL_ZONES);
  const [pickers] = useState<PickerEntity[]>(INITIAL_PICKERS);
  const [exceptions, setExceptions] = useState<ExceptionTicket[]>(INITIAL_EXCEPTIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [financials, setFinancials] = useState<FinancialSnapshot>(INITIAL_FINANCIALS);

  // Simulation state
  const [simulationParams, setSimulationParams] = useState<SimulationParams>(BASELINE_SIMULATION_PARAMS);
  const [simulationDiff, setSimulationDiff] = useState<ScenarioDiff>(() => computeScenarioDiff(BASELINE_SIMULATION_PARAMS, INITIAL_ORDERS));

  // Recalculate financials whenever orders or exceptions change
  useEffect(() => {
    const updated = calculateLiveFinancials(orders, skus, exceptions);
    setFinancials(updated);
  }, [orders, skus, exceptions]);

  // Recalculate simulation diff when simulation parameters or orders change
  useEffect(() => {
    const diff = computeScenarioDiff(simulationParams, orders);
    setSimulationDiff(diff);
  }, [simulationParams, orders]);

  // Helper to add audit log entry
  const addAuditLog = useCallback((
    userPersona: AuditLogEntry['userPersona'],
    actionCategory: AuditLogEntry['actionCategory'],
    title: string,
    details: string,
    badgeColor: AuditLogEntry['badgeColor'] = 'blue',
    impactAmount?: number
  ) => {
    const newEntry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      userPersona,
      actionCategory,
      title,
      details,
      impactAmount,
      badgeColor,
    };
    setAuditLogs(prev => [newEntry, ...prev]);
  }, []);

  // Action: Adjust Stock
  const adjustStock = useCallback((adjustment: StockAdjustment) => {
    const targetSku = skus.find(s => s.id === adjustment.skuId);
    if (!targetSku) {
      return { success: false, message: 'SKU not found.' };
    }

    const { updatedSku, costImpact, error } = applyStockAdjustment(targetSku, adjustment);
    if (error) {
      return { success: false, message: error };
    }

    setSkus(prev => prev.map(s => (s.id === targetSku.id ? updatedSku : s)));

    addAuditLog(
      'INVENTORY_LEAD',
      'INVENTORY_ADJUST',
      `Manual Stock Adjustment: ${targetSku.sku}`,
      `Adjusted count by ${adjustment.quantityDelta > 0 ? '+' : ''}${adjustment.quantityDelta} units. Reason: ${adjustment.reasonCode}. Operator: ${adjustment.operator}. Notes: ${adjustment.notes || 'None'}.`,
      adjustment.quantityDelta >= 0 ? 'emerald' : 'amber',
      costImpact
    );

    const announcement = `Stock for ${targetSku.sku} adjusted by ${adjustment.quantityDelta} units. New available: ${updatedSku.availableStock}.`;
    setLiveAnnouncement(announcement);

    return { success: true, message: `Successfully adjusted stock for ${targetSku.sku}.` };
  }, [skus, addAuditLog]);

  // Action: Trigger Purchase Order Reorder
  const triggerReorder = useCallback((skuId: string, quantity: number) => {
    const sku = skus.find(s => s.id === skuId);
    if (!sku) return { success: false, message: 'SKU not found.' };

    const estimatedCost = quantity * sku.unitCost;
    
    // Simulate stock inbound arrival
    const updatedSku: InventorySKU = {
      ...sku,
      currentStock: sku.currentStock + quantity,
      availableStock: sku.availableStock + quantity,
      status: 'HEALTHY',
    };

    setSkus(prev => prev.map(s => (s.id === skuId ? updatedSku : s)));

    addAuditLog(
      'INVENTORY_LEAD',
      'REORDER_TRIGGERED',
      `Purchase Order Created: ${sku.sku}`,
      `Created expedited PO for ${quantity} units with ${sku.supplierName}. Lead time: ${sku.supplierLeadDays} days. Cost: $${estimatedCost.toLocaleString()}.`,
      'purple',
      estimatedCost
    );

    const announcement = `Emergency Purchase Order dispatched for ${quantity} units of ${sku.sku}. Supplier: ${sku.supplierName}.`;
    setLiveAnnouncement(announcement);

    return { success: true, message: `Successfully placed order for ${quantity} units of ${sku.sku}.` };
  }, [skus, addAuditLog]);

  // Action: Wave Allocation
  const runWaveAllocation = useCallback((algorithm: 'FIFO' | 'PRIORITY_URGENCY') => {
    const { updatedOrders, updatedSkus, result } = executeWave(orders, skus, algorithm);
    setOrders(updatedOrders);
    setSkus(updatedSkus);

    addAuditLog(
      'OPS_DIRECTOR',
      'WAVE_RELEASE',
      `Wave Allocation Released (#${result.waveId})`,
      `Executed ${algorithm} algorithm. Allocated ${result.totalUnitsAllocated} units across ${result.allocatedOrdersCount} orders. Shortage orders: ${result.shortageOrdersCount}.`,
      'blue'
    );

    const announcement = `Wave ${result.waveId} released using ${algorithm}. ${result.allocatedOrdersCount} orders fully allocated.`;
    setLiveAnnouncement(announcement);

    return result;
  }, [orders, skus, addAuditLog]);

  // Action: Execute AI Recommendation
  const executeRecommendation = useCallback((recId: string) => {
    const rec = recommendations.find(r => r.id === recId);
    if (!rec || rec.isExecuted) return null;

    const {
      updatedOrders,
      updatedSkus,
      updatedBays,
      updatedZones,
      updatedFinancials,
      result
    } = executeAIRecommendation(rec, orders, skus, dockBays, zones, financials);

    setOrders(updatedOrders);
    setSkus(updatedSkus);
    setDockBays(updatedBays);
    setZones(updatedZones);
    setFinancials(updatedFinancials);

    // Mark recommendation as executed
    setRecommendations(prev => prev.map(r => r.id === recId ? { ...r, isExecuted: true, executedAt: new Date().toISOString() } : r));
    // Mark associated crisis issue as resolved
    setCrisisIssues(prev => prev.map(c => c.id === rec.issueId ? { ...c, status: 'RESOLVED' } : c));

    addAuditLog(
      'AI_DECISION_ENGINE',
      'AI_AUTO_ACTION',
      `Executed Resolution: ${rec.title}`,
      `${result.message} Protected $${result.revenueProtected.toLocaleString()} and saved ${result.ordersSaved} orders.`,
      'cyan',
      result.revenueProtected
    );

    const announcement = `AI Recommendation executed: ${rec.title}. ${result.message}`;
    setLiveAnnouncement(announcement);

    return result;
  }, [recommendations, orders, skus, dockBays, zones, financials, addAuditLog]);

  // Action: Dismiss Crisis Issue
  const dismissCrisisIssue = useCallback((issueId: string) => {
    setCrisisIssues(prev => prev.map(i => i.id === issueId ? { ...i, status: 'DISMISSED' } : i));
    setRecommendations(prev => prev.map(r => r.issueId === issueId ? { ...r, isExecuted: true } : r));
    setLiveAnnouncement(`Crisis issue ${issueId} dismissed by operator.`);
  }, []);

  // Action: Update Simulation Params
  const updateSimulationParams = useCallback((params: Partial<SimulationParams>) => {
    setSimulationParams(prev => ({ ...prev, ...params }));
  }, []);

  // Action: Commit Simulation to Live
  const commitSimulationToLive = useCallback(() => {
    // If simulator enabled priority urgency wave allocation, run it on live orders
    if (simulationParams.stockPriorityMode !== 'FIFO') {
      const { updatedOrders, updatedSkus } = executeWave(orders, skus, 'PRIORITY_URGENCY');
      setOrders(updatedOrders);
      setSkus(updatedSkus);
    }

    addAuditLog(
      'OPS_DIRECTOR',
      'SIMULATION_COMMIT',
      'What-If Scenario Deployed to Live Operations',
      `Applied configuration: +${simulationParams.workforceIncreasePct}% Workforce, ${simulationParams.courierTier} Shipping, ${simulationParams.stockPriorityMode} Allocation, ${simulationParams.overtimeHours}h Overtime. Projected Net ROI: +$${simulationDiff.simulated.netProfitDelta.toLocaleString()}.`,
      'purple',
      simulationDiff.simulated.netProfitDelta
    );

    const announcement = `What-If scenario deployed to live operations! Projected Net Profit Delta: +$${simulationDiff.simulated.netProfitDelta.toLocaleString()}.`;
    setLiveAnnouncement(announcement);
  }, [simulationParams, simulationDiff, orders, skus, addAuditLog]);

  // Action: Log Exception
  const logException = useCallback((input: NewExceptionInput) => {
    const { ticket, error } = createExceptionTicket(input, skus, orders);
    if (error) return { success: false, message: error };

    setExceptions(prev => [ticket, ...prev]);

    addAuditLog(
      'INVENTORY_LEAD',
      'EXCEPTION_RESOLVED',
      `New Discrepancy Ticket: ${ticket.ticketNumber}`,
      `Type: ${ticket.type}, Severity: ${ticket.severity}. ${ticket.description}. Financial Impact: $${ticket.financialImpact.toLocaleString()}.`,
      'rose',
      -ticket.financialImpact
    );

    const announcement = `New exception ticket ${ticket.ticketNumber} filed: ${ticket.description}`;
    setLiveAnnouncement(announcement);

    return { success: true, message: `Ticket ${ticket.ticketNumber} logged successfully.` };
  }, [skus, orders, addAuditLog]);

  // Action: Resolve Exception
  const resolveException = useCallback((ticketId: string, resolutionAction: string) => {
    const ticket = exceptions.find(e => e.id === ticketId);
    if (!ticket) return { success: false, message: 'Ticket not found.' };

    const { resolvedTicket, financialRecovered } = resolveExceptionTicket(ticket, resolutionAction);
    setExceptions(prev => prev.map(e => e.id === ticketId ? resolvedTicket : e));

    addAuditLog(
      'OPS_DIRECTOR',
      'EXCEPTION_RESOLVED',
      `Exception Ticket Resolved: ${ticket.ticketNumber}`,
      `Action: ${resolutionAction}. Recovered financial impact: $${financialRecovered.toLocaleString()}.`,
      'emerald',
      financialRecovered
    );

    const announcement = `Exception ticket ${ticket.ticketNumber} resolved: ${resolutionAction}.`;
    setLiveAnnouncement(announcement);

    return { success: true, message: `Ticket ${ticket.ticketNumber} marked as resolved.` };
  }, [exceptions, addAuditLog]);

  // Reset to initial mock data
  const resetToMockData = useCallback(() => {
    setSkus(INITIAL_SKUS);
    setOrders(INITIAL_ORDERS);
    setCrisisIssues(INITIAL_CRISIS_ISSUES);
    setRecommendations(INITIAL_RECOMMENDATIONS);
    setDockBays(INITIAL_DOCK_BAYS);
    setZones(INITIAL_ZONES);
    setExceptions(INITIAL_EXCEPTIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setFinancials(INITIAL_FINANCIALS);
    setSimulationParams(BASELINE_SIMULATION_PARAMS);
    setLiveAnnouncement('Warehouse operations restored to baseline telemetry state.');
  }, []);

  return (
    <WarehouseContext.Provider
      value={{
        activeTab,
        setActiveTab,
        highContrastMode,
        setHighContrastMode,
        soundEnabled,
        setSoundEnabled,
        liveAnnouncement,
        setLiveAnnouncement,
        skus,
        orders,
        crisisIssues,
        recommendations,
        dockBays,
        zones,
        pickers,
        exceptions,
        auditLogs,
        financials,
        simulationParams,
        simulationDiff,
        updateSimulationParams,
        commitSimulationToLive,
        adjustStock,
        triggerReorder,
        runWaveAllocation,
        executeRecommendation,
        dismissCrisisIssue,
        logException,
        resolveException,
        resetToMockData,
      }}
    >
      {children}
    </WarehouseContext.Provider>
  );
};

export const useWarehouse = (): WarehouseContextType => {
  const context = useContext(WarehouseContext);
  if (!context) {
    throw new Error('useWarehouse must be used within a WarehouseProvider');
  }
  return context;
};
