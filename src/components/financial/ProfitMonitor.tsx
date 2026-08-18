import React from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  ShieldAlert, 
  Truck, 
  PieChart
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { MetricCard } from '../common/MetricCard';
import { FinancialCharts } from './FinancialCharts';
import { calculateCategoryMargins } from '../../services/financialEngine';

export const ProfitMonitor: React.FC = () => {
  const { financials, orders, skus, setActiveTab } = useWarehouse();
  const categoryMargins = calculateCategoryMargins(orders, skus);

  const {
    revenueToday,
    projectedGrossRevenue,
    cogs,
    logisticsCost,
    operationalLosses,
    lossBreakdown,
    netProfit,
    netMarginPct,
  } = financials;

  return (
    <section aria-labelledby="profit-monitor-heading" className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <TrendingUp className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 id="profit-monitor-heading" className="text-xl font-bold text-white tracking-tight">
              Financial Intelligence & Real-Time Profit Monitor
            </h1>
            <p className="text-xs text-slate-400">
              Live operational P&L ledger tracking real-time revenue, COGS, logistics freight, and leakage penalties.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
            Real-time margin recalculation active
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Revenue In-Flight Today"
          value={`$${revenueToday.toLocaleString()}`}
          subtitle={`Projected: $${projectedGrossRevenue.toLocaleString()}`}
          icon={DollarSign}
          iconColor="text-blue-400"
          statusColor="blue"
          trend={{ value: '18.4%', isPositive: true, label: 'vs yesterday' }}
        />

        <MetricCard
          title="Estimated Net Profit"
          value={`$${netProfit.toLocaleString()}`}
          subtitle={`COGS: $${cogs.toLocaleString()}`}
          icon={TrendingUp}
          iconColor="text-emerald-400"
          statusColor="emerald"
          trend={{ value: `${netMarginPct}%`, isPositive: netProfit > 0, label: 'net margin' }}
        />

        <MetricCard
          title="Logistics & Freight Costs"
          value={`$${logisticsCost.toLocaleString()}`}
          subtitle="Linehaul + dispatch handling"
          icon={Truck}
          iconColor="text-amber-400"
          statusColor="amber"
          trend={{ value: '15.1%', isPositive: false, label: 'of revenue' }}
        />

        <MetricCard
          title="Operational Loss Leakage"
          value={`$${operationalLosses.toLocaleString()}`}
          subtitle="Scrap, SLA penalties & rush fees"
          icon={ShieldAlert}
          iconColor="text-rose-400"
          statusColor={operationalLosses > 5000 ? 'rose' : 'slate'}
          trend={{ value: `${((operationalLosses / Math.max(1, revenueToday)) * 100).toFixed(1)}%`, isPositive: false, label: 'leakage rate' }}
          onClick={() => setActiveTab('exceptions')}
        />
      </div>

      {/* Interactive Recharts Breakdown */}
      <FinancialCharts financials={financials} />

      {/* Operational Loss Intelligence Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Loss Leakage Breakdown */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" aria-hidden="true" />
              Operational Loss Leakage Intelligence
            </h3>
            <button
              onClick={() => setActiveTab('exceptions')}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold"
            >
              View Exceptions Hub →
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500" aria-hidden="true" />
                <div>
                  <span className="text-xs font-semibold text-white">SLA Carrier Delay Penalties</span>
                  <p className="text-[10px] text-slate-400">Late dispatch contractual penalties on Tier-1 orders</p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-rose-400">
                ${lossBreakdown.delayPenalties.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500" aria-hidden="true" />
                <div>
                  <span className="text-xs font-semibold text-white">Damaged Inventory Scrap</span>
                  <p className="text-[10px] text-slate-400">Handling accidents and QA drop verification write-offs</p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400">
                ${lossBreakdown.damagedScrap.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-purple-500" aria-hidden="true" />
                <div>
                  <span className="text-xs font-semibold text-white">Picking Discrepancies & Adjustments</span>
                  <p className="text-[10px] text-slate-400">Cycle count variances and mispick re-routing</p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-purple-400">
                ${lossBreakdown.wrongPickCosts.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Category Margin Analysis Table */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <PieChart className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              Category Gross Margin Breakdown
            </h3>
            <span className="text-xs text-slate-400">Live order item distribution</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th scope="col" className="pb-2 font-semibold">Category</th>
                  <th scope="col" className="pb-2 font-semibold text-right">Revenue</th>
                  <th scope="col" className="pb-2 font-semibold text-right">Profit</th>
                  <th scope="col" className="pb-2 font-semibold text-right">Margin %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {categoryMargins.map((cat) => (
                  <tr key={cat.category} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 font-medium text-white">{cat.category}</td>
                    <td className="py-2.5 text-right font-mono">${cat.revenue.toLocaleString()}</td>
                    <td className="py-2.5 text-right font-mono text-emerald-400">
                      ${cat.profit.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold">
                      <span className={cat.marginPct >= 40 ? 'text-emerald-400' : cat.marginPct > 0 ? 'text-amber-400' : 'text-rose-400'}>
                        {cat.marginPct}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </section>
  );
};
