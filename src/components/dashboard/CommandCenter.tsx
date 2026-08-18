import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Package, 
  AlertOctagon, 
  TrendingUp, 
  Clock 
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { MetricCard } from '../common/MetricCard';
import { QuickActionLaunchpad } from './QuickActionLaunchpad';
import { WaveAllocationModal } from '../orders/WaveAllocationModal';
import { ReorderModal } from '../inventory/ReorderModal';
import { LogExceptionModal } from '../exceptions/LogExceptionModal';

export const CommandCenter: React.FC = () => {
  const { 
    orders, 
    skus, 
    crisisIssues, 
    financials, 
    auditLogs, 
    setActiveTab 
  } = useWarehouse();

  const [isWaveModalOpen, setIsWaveModalOpen] = useState(false);
  const [isReorderModalOpen, setIsReorderModalOpen] = useState(false);
  const [isExceptionModalOpen, setIsExceptionModalOpen] = useState(false);

  const activeCrises = crisisIssues.filter(c => c.status === 'ACTIVE');
  const delayedOrders = orders.filter(o => o.status === 'DELAYED' || o.atRisk);
  const shippedOrders = orders.filter(o => o.status === 'SHIPPED');
  const inProgressOrders = orders.filter(o => o.status === 'PICKING' || o.status === 'PACKED' || o.status === 'STAGED' || o.status === 'ALLOCATED');
  const pendingOrders = orders.filter(o => o.status === 'PENDING');
  const criticalSkus = skus.filter(s => s.status === 'CRITICAL' || s.status === 'OUT_OF_STOCK');

  // Fulfillment pipeline calculations
  const totalOrders = orders.length;
  const fulfilledPct = totalOrders > 0 ? Math.round((shippedOrders.length / totalOrders) * 100) : 0;
  const inProgressPct = totalOrders > 0 ? Math.round((inProgressOrders.length / totalOrders) * 100) : 0;
  const delayedPct = totalOrders > 0 ? Math.round((delayedOrders.length / totalOrders) * 100) : 0;

  return (
    <section aria-labelledby="command-center-heading" className="space-y-6">
      
      {/* Welcome & Live Status Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <h1 id="command-center-heading" className="text-xl font-bold text-white tracking-tight">
              Executive Command Center & Floor Operations
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time warehouse telemetry, autonomous fulfillment triage, and SLA health indicators.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('crisis-center')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 rounded-lg text-xs font-semibold transition-all animate-pulse"
          >
            <AlertOctagon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{activeCrises.length} Active Anomalies</span>
          </button>
        </div>
      </div>

      {/* Core Executive KPI Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Fulfillment Order Queue"
          value={`${inProgressOrders.length + pendingOrders.length} In-Flight`}
          subtitle={`${shippedOrders.length} fulfilled • ${totalOrders} total`}
          icon={ShoppingCart}
          iconColor="text-blue-400"
          statusColor="blue"
          onClick={() => setActiveTab('orders')}
        />

        <MetricCard
          title="Active Crisis Anomalies"
          value={activeCrises.length}
          subtitle={`$${activeCrises.reduce((sum, c) => sum + c.revenueAtRisk, 0).toLocaleString()} at risk`}
          icon={AlertOctagon}
          iconColor="text-rose-400"
          statusColor={activeCrises.length > 0 ? 'rose' : 'emerald'}
          onClick={() => setActiveTab('crisis-center')}
        />

        <MetricCard
          title="Critical Inventory SKUs"
          value={criticalSkus.length}
          subtitle={`${skus.filter(s => s.status === 'LOW_STOCK').length} low-stock SKUs`}
          icon={Package}
          iconColor="text-amber-400"
          statusColor={criticalSkus.length > 0 ? 'amber' : 'slate'}
          onClick={() => setActiveTab('inventory')}
        />

        <MetricCard
          title="Net Operating Margin"
          value={`${financials.netMarginPct}%`}
          subtitle={`Net Profit: $${financials.netProfit.toLocaleString()}`}
          icon={TrendingUp}
          iconColor="text-emerald-400"
          statusColor="emerald"
          onClick={() => setActiveTab('profit-monitor')}
        />
      </div>

      {/* Fulfillment Pipeline Progress Bar */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" aria-hidden="true" />
              Live Order Fulfillment Pipeline
            </h3>
            <p className="text-xs text-slate-400">
              Shift progression: Received → Wave Allocated → Picking → Packing → Staged → Shipped.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-400">
            {fulfilledPct}% Dispatched
          </span>
        </div>

        {/* Multi-stage bar */}
        <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden flex gap-0.5">
          <div style={{ width: `${fulfilledPct}%` }} className="bg-emerald-500 transition-all duration-500" title={`Shipped: ${fulfilledPct}%`} />
          <div style={{ width: `${inProgressPct}%` }} className="bg-blue-500 transition-all duration-500" title={`In Progress: ${inProgressPct}%`} />
          <div style={{ width: `${delayedPct}%` }} className="bg-rose-500 transition-all duration-500" title={`Delayed: ${delayedPct}%`} />
        </div>

        <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 pt-1">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"/> Dispatched ({shippedOrders.length})</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block"/> In Fulfillment ({inProgressOrders.length})</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"/> Delayed / At-Risk ({delayedOrders.length})</span>
          </div>
          <button
            onClick={() => setActiveTab('orders')}
            className="text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
          >
            Manage Wave Queue →
          </button>
        </div>
      </div>

      {/* Operator Launchpad */}
      <QuickActionLaunchpad
        onOpenWaveModal={() => setIsWaveModalOpen(true)}
        onOpenReorderModal={() => setIsReorderModalOpen(true)}
        onOpenExceptionModal={() => setIsExceptionModalOpen(true)}
      />

      {/* Split Grid: Crisis Triage & Recent Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Active Crisis Feed */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-rose-400" aria-hidden="true" />
              Active Crisis Triage Stream ({activeCrises.length})
            </h3>
            <button
              onClick={() => setActiveTab('crisis-center')}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold"
            >
              Open Crisis Center →
            </button>
          </div>

          <div className="space-y-3">
            {activeCrises.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-400">
                No active anomalies detected. Operations running smoothly.
              </div>
            ) : (
              activeCrises.map(issue => (
                <div
                  key={issue.id}
                  onClick={() => setActiveTab('crisis-center')}
                  className="p-3.5 rounded-xl bg-slate-950/60 hover:bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white truncate max-w-[280px]">
                      {issue.title}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      {issue.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {issue.description}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1">
                    <span className="text-amber-400 font-semibold">At Risk: ${issue.revenueAtRisk.toLocaleString()}</span>
                    <span>1-Click AI Fix Available →</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Live Activity & Audit Stream */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              Live Immutable Audit Log
            </h3>
            <button
              onClick={() => setActiveTab('audit-logs')}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold"
            >
              Full Ledger →
            </button>
          </div>

          <div className="space-y-3">
            {auditLogs.slice(0, 4).map(log => (
              <div key={log.id} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">{log.title}</span>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-1">{log.details}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Action Modals */}
      <WaveAllocationModal
        isOpen={isWaveModalOpen}
        onClose={() => setIsWaveModalOpen(false)}
      />
      <ReorderModal
        isOpen={isReorderModalOpen}
        onClose={() => setIsReorderModalOpen(false)}
      />
      <LogExceptionModal
        isOpen={isExceptionModalOpen}
        onClose={() => setIsExceptionModalOpen(false)}
      />

    </section>
  );
};
