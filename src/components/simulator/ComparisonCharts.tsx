import React from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  Cell 
} from 'recharts';
import { ScenarioDiff } from '../../types/simulation';

interface ComparisonChartsProps {
  diff: ScenarioDiff;
}

export const ComparisonCharts: React.FC<ComparisonChartsProps> = ({ diff }) => {
  const { baseline, simulated } = diff;

  // Comparison dataset for core operational KPIs
  const kpiComparisonData = [
    {
      metric: 'Throughput (Units/Hr)',
      Baseline: baseline.throughputUnitsPerHour,
      Simulated: simulated.throughputUnitsPerHour,
    },
    {
      metric: 'SLA Compliance (%)',
      Baseline: baseline.slaCompliancePct,
      Simulated: simulated.slaCompliancePct,
    },
    {
      metric: 'Customer Trust Index',
      Baseline: baseline.customerTrustIndex,
      Simulated: simulated.customerTrustIndex,
    },
    {
      metric: 'Delayed Orders',
      Baseline: baseline.delayedOrdersCount,
      Simulated: simulated.delayedOrdersCount,
    },
  ];

  // Financial ROI comparison
  const financialData = [
    {
      category: 'Labor Cost',
      amount: simulated.incrementalLaborCost,
      type: 'cost',
    },
    {
      category: 'Courier Surcharge',
      amount: simulated.courierSurcharge,
      type: 'cost',
    },
    {
      category: 'SLA Penalties Saved',
      amount: simulated.slaPenaltiesSaved,
      type: 'benefit',
    },
    {
      category: 'Net Profit ROI Delta',
      amount: simulated.netProfitDelta,
      type: 'net',
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* Operational KPI Diff Chart */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">
              Operational Performance: Baseline vs Simulated
            </h3>
            <p className="text-xs text-slate-400">
              Throughput, SLA compliance, and order delay reduction comparison.
            </p>
          </div>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={kpiComparisonData}
              margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis 
                dataKey="metric" 
                stroke="#94a3b8" 
                fontSize={11} 
                tickLine={false} 
                interval={0}
                angle={-10}
                textAnchor="end"
              />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#fff',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar dataKey="Baseline" fill="#64748b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Simulated" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Financial ROI Breakdown Chart */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight">
              Financial Impact & Net ROI Delta ($)
            </h3>
            <p className="text-xs text-slate-400">
              Incremental expenses vs avoided penalty savings and profit upside.
            </p>
          </div>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={financialData}
              margin={{ top: 10, right: 10, left: -10, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis 
                dataKey="category" 
                stroke="#94a3b8" 
                fontSize={11} 
                tickLine={false}
                interval={0}
                angle={-10}
                textAnchor="end"
              />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(val) => `$${val / 1000}k`} />
              <Tooltip
                formatter={(val: number) => [`$${val.toLocaleString()}`, 'Amount']}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#fff',
                }}
              />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                {financialData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.type === 'cost' ? '#ef4444' : entry.type === 'benefit' ? '#10b981' : '#8b5cf6'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
