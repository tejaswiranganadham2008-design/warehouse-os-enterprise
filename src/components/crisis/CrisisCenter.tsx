import React, { useState } from 'react';
import { 
  AlertOctagon, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  Filter, 
  Sparkles, 
  Zap 
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { RecommendationCard } from './RecommendationCard';
import { OneClickActionModal } from './OneClickActionModal';
import { MetricCard } from '../common/MetricCard';
import { AIRecommendation } from '../../types/crisis';

export const CrisisCenter: React.FC = () => {
  const { crisisIssues, recommendations, executeRecommendation } = useWarehouse();
  const [selectedRecommendation, setSelectedRecommendation] = useState<AIRecommendation | null>(null);
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH'>('ALL');

  const activeIssues = crisisIssues.filter(c => c.status === 'ACTIVE');
  const resolvedIssues = crisisIssues.filter(c => c.status === 'RESOLVED');

  const totalRevenueAtRisk = activeIssues.reduce((sum, i) => sum + i.revenueAtRisk, 0);
  const totalSlaBreachesAtRisk = activeIssues.reduce((sum, i) => sum + i.slaBreachCount, 0);

  const filteredRecommendations = recommendations.filter(rec => {
    if (severityFilter === 'ALL') return true;
    return rec.severity === severityFilter;
  });

  return (
    <section aria-labelledby="crisis-center-heading" className="space-y-6">
      
      {/* Top Banner & KPI Metrics */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30">
              <AlertOctagon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 id="crisis-center-heading" className="text-xl font-bold text-white tracking-tight">
                Crisis Center & Autonomous Decision Desk
              </h1>
              <p className="text-xs text-slate-400">
                Continuous telemetry scan detects inventory shortfalls, dock bottlenecks, and cold-chain excursions.
              </p>
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" aria-hidden="true" />
          <span className="text-xs text-slate-400 font-medium">Filter:</span>
          {(['ALL', 'CRITICAL', 'HIGH'] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                severityFilter === sev
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-slate-800/80 text-slate-400 hover:text-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Scorecard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Crisis Anomalies"
          value={activeIssues.length}
          subtitle={`${resolvedIssues.length} resolved today`}
          icon={AlertOctagon}
          iconColor="text-rose-400"
          statusColor={activeIssues.length > 0 ? 'rose' : 'emerald'}
        />
        <MetricCard
          title="Total Revenue at Risk"
          value={`$${totalRevenueAtRisk.toLocaleString()}`}
          subtitle="Contractual SLA & order value"
          icon={DollarSign}
          iconColor="text-amber-400"
          statusColor="amber"
          trend={{ value: `${activeIssues.length} orders`, isPositive: false, label: 'impacted' }}
        />
        <MetricCard
          title="SLA Breaches Imminent"
          value={totalSlaBreachesAtRisk}
          subtitle="Within next 60 minutes"
          icon={Clock}
          iconColor="text-red-400"
          statusColor={totalSlaBreachesAtRisk > 0 ? 'rose' : 'slate'}
        />
        <MetricCard
          title="AI Remediation Confidence"
          value="96.4%"
          subtitle="Autonomous resolution accuracy"
          icon={Sparkles}
          iconColor="text-purple-400"
          statusColor="purple"
          trend={{ value: '100%', isPositive: true, label: 'remediation rate' }}
        />
      </div>

      {/* Structured Recommendation Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-400" aria-hidden="true" />
            Active AI Prescriptive Recommendation Cards ({filteredRecommendations.length})
          </h2>
        </div>

        {filteredRecommendations.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" aria-hidden="true" />
            <h3 className="text-base font-bold text-white">All Warehouse Systems Optimal</h3>
            <p className="text-xs text-slate-400">
              No anomalies match the selected filter. Live autonomous monitor is scanning continuously.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRecommendations.map((rec) => (
              <RecommendationCard
                key={rec.id}
                recommendation={rec}
                onExecute={(r) => setSelectedRecommendation(r)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Resolution Confirmation Modal */}
      <OneClickActionModal
        isOpen={!!selectedRecommendation}
        onClose={() => setSelectedRecommendation(null)}
        recommendation={selectedRecommendation}
        onConfirmExecute={(recId) => executeRecommendation(recId)}
      />
    </section>
  );
};
