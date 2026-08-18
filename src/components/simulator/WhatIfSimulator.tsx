import React, { useState } from 'react';
import { 
  Sparkles, 
  Users, 
  Truck, 
  Zap, 
  Clock, 
  RotateCcw, 
  Layers, 
  Thermometer, 
  ArrowRight,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { MetricCard } from '../common/MetricCard';
import { ComparisonCharts } from './ComparisonCharts';
import { ApplyScenarioModal } from './ApplyScenarioModal';
import { CourierTier, AllocationMode } from '../../types/simulation';
import { BASELINE_SIMULATION_PARAMS } from '../../services/whatIfSimulatorEngine';

export const WhatIfSimulator: React.FC = () => {
  const { 
    simulationParams, 
    simulationDiff, 
    updateSimulationParams, 
    commitSimulationToLive 
  } = useWarehouse();

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  const { baseline, simulated, deltaThroughput, deltaDelayedOrders, deltaSlaCompliance, deltaNetProfit } = simulationDiff;

  return (
    <section aria-labelledby="simulator-heading" className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 id="simulator-heading" className="text-xl font-bold text-white tracking-tight">
              What-If Decision Desk & Scenario Simulator
            </h1>
            <p className="text-xs text-slate-400">
              Simulate operational levers in real time: scale workforce, upgrade courier tiers, and adjust allocation priority.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => updateSimulationParams(BASELINE_SIMULATION_PARAMS)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Baseline</span>
          </button>

          <button
            onClick={() => setIsApplyModalOpen(true)}
            aria-label="Apply current simulation scenario to live warehouse operations"
            className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/25 transition-all hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Deploy to Live Floor</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Real-time Projected KPI Diff Scorecard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Projected Throughput"
          value={`${simulated.throughputUnitsPerHour} u/hr`}
          subtitle={`Baseline: ${baseline.throughputUnitsPerHour} u/hr`}
          icon={Zap}
          iconColor="text-blue-400"
          statusColor="blue"
          trend={{
            value: `${deltaThroughput >= 0 ? '+' : ''}${deltaThroughput} units/hr`,
            isPositive: deltaThroughput >= 0,
          }}
        />

        <MetricCard
          title="Delayed Orders"
          value={simulated.delayedOrdersCount}
          subtitle={`Baseline: ${baseline.delayedOrdersCount} delayed`}
          icon={Clock}
          iconColor="text-amber-400"
          statusColor={simulated.delayedOrdersCount === 0 ? 'emerald' : 'amber'}
          trend={{
            value: `${deltaDelayedOrders} orders`,
            isPositive: deltaDelayedOrders <= 0,
            label: 'reduction',
          }}
        />

        <MetricCard
          title="Customer SLA Compliance"
          value={`${simulated.slaCompliancePct}%`}
          subtitle={`Trust Index: ${simulated.customerTrustIndex}/100`}
          icon={TrendingUp}
          iconColor="text-emerald-400"
          statusColor="emerald"
          trend={{
            value: `${deltaSlaCompliance >= 0 ? '+' : ''}${deltaSlaCompliance}%`,
            isPositive: deltaSlaCompliance >= 0,
          }}
        />

        <MetricCard
          title="Net ROI Profit Delta"
          value={`${deltaNetProfit >= 0 ? '+' : ''}$${deltaNetProfit.toLocaleString()}`}
          subtitle={`ROI Ratio: ${simulated.roiRatio}x`}
          icon={DollarSign}
          iconColor="text-purple-400"
          statusColor="purple"
          trend={{
            value: `$${simulated.slaPenaltiesSaved.toLocaleString()}`,
            isPositive: true,
            label: 'penalties saved',
          }}
        />
      </div>

      {/* Interactive Levers Control Desk */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl backdrop-blur-md space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-400" aria-hidden="true" />
            Decision Levers & Operational Parameters
          </h2>
          <span className="text-xs text-slate-400">
            Real-time multi-variable sensitivity simulation
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Lever 1: Workforce Scaling Slider */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="workforce-slider" className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-blue-400" aria-hidden="true" />
                Workforce Capacity Scale
              </label>
              <span className="text-xs font-mono font-bold text-blue-400">
                +{simulationParams.workforceIncreasePct}%
              </span>
            </div>
            <input
              id="workforce-slider"
              type="range"
              min={0}
              max={100}
              step={10}
              value={simulationParams.workforceIncreasePct}
              onChange={(e) => updateSimulationParams({ workforceIncreasePct: Number(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>Standard (0%)</span>
              <span>+50% Extra</span>
              <span>+100% Surge</span>
            </div>
          </div>

          {/* Lever 2: Overtime Shift Slider */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="overtime-slider" className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-400" aria-hidden="true" />
                Overtime Extension Shift
              </label>
              <span className="text-xs font-mono font-bold text-amber-400">
                {simulationParams.overtimeHours} Hours
              </span>
            </div>
            <input
              id="overtime-slider"
              type="range"
              min={0}
              max={8}
              step={1}
              value={simulationParams.overtimeHours}
              onChange={(e) => updateSimulationParams({ overtimeHours: Number(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0h (Standard)</span>
              <span>4h Extended</span>
              <span>8h Double Shift</span>
            </div>
          </div>

          {/* Lever 3: Courier Tier Upgrade */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              Carrier Service Tier
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['STANDARD', 'EXPRESS_AIR', 'SAME_DAY'] as CourierTier[]).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => updateSimulationParams({ courierTier: tier })}
                  className={`py-2 text-[11px] font-semibold rounded-lg transition-all ${
                    simulationParams.courierTier === tier
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {tier === 'STANDARD' ? 'Ground' : tier === 'EXPRESS_AIR' ? 'Express' : 'Same-Day'}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-400">
              {simulationParams.courierTier === 'STANDARD' ? 'Standard 24-48h dispatch transit.' : simulationParams.courierTier === 'EXPRESS_AIR' ? 'Guaranteed Next-Morning Air transit.' : 'Immediate 4-hour point-to-point courier.'}
            </p>
          </div>

          {/* Lever 4: Stock Allocation Strategy */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-purple-400" aria-hidden="true" />
              Wave Allocation Algorithm
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['FIFO', 'PRIORITY_URGENCY', 'VIP_FIRST'] as AllocationMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateSimulationParams({ stockPriorityMode: mode })}
                  className={`py-2 text-[11px] font-semibold rounded-lg transition-all ${
                    simulationParams.stockPriorityMode === mode
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {mode === 'FIFO' ? 'FIFO' : mode === 'PRIORITY_URGENCY' ? 'Urgency' : 'VIP First'}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-400">
              {simulationParams.stockPriorityMode === 'FIFO' ? 'Strict chronological release.' : 'Optimizes for SLA contract penalties.'}
            </p>
          </div>

          {/* Lever 5: Flex Cold-Chain Buffer */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="flex-cold-toggle" className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                Flex Cold-Chain Capacity
              </label>
              <input
                id="flex-cold-toggle"
                type="checkbox"
                checked={simulationParams.flexColdChainEnabled}
                onChange={(e) => updateSimulationParams({ flexColdChainEnabled: e.target.checked })}
                className="w-4 h-4 rounded text-cyan-500 bg-slate-800 border-slate-700 focus:ring-cyan-400 cursor-pointer"
              />
            </div>
            <p className="text-xs text-slate-300">
              {simulationParams.flexColdChainEnabled ? 'Active: Expands Zone C buffer into modular chamber +25 units/hr.' : 'Inactive: Standard chilled capacity.'}
            </p>
          </div>

          {/* Lever 6: Express Dock Lanes */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="dock-lanes-slider" className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-indigo-400" aria-hidden="true" />
                Dedicated Express Dock Bays
              </label>
              <span className="text-xs font-mono font-bold text-indigo-400">
                {simulationParams.dockExpressLanes} Bay{simulationParams.dockExpressLanes > 1 ? 's' : ''}
              </span>
            </div>
            <input
              id="dock-lanes-slider"
              type="range"
              min={1}
              max={4}
              step={1}
              value={simulationParams.dockExpressLanes}
              onChange={(e) => updateSimulationParams({ dockExpressLanes: Number(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>1 Bay</span>
              <span>2 Bays</span>
              <span>4 Bays</span>
            </div>
          </div>

        </div>
      </div>

      {/* Dynamic Visual Diff Charts */}
      <ComparisonCharts diff={simulationDiff} />

      {/* Apply Scenario Modal */}
      <ApplyScenarioModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        params={simulationParams}
        diff={simulationDiff}
        onConfirm={commitSimulationToLive}
      />
    </section>
  );
};
