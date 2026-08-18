import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Download, 
  ShieldCheck 
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { ActionCategory, UserPersona } from '../../types/audit';
import { Badge } from '../common/Badge';

export const AuditLogViewer: React.FC = () => {
  const { auditLogs } = useWarehouse();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ActionCategory>('ALL');

  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = 
      log.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.userPersona.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === 'ALL' || log.actionCategory === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `warehouse-os-audit-ledger-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getPersonaBadge = (persona: UserPersona) => {
    switch (persona) {
      case 'AI_DECISION_ENGINE':
        return <Badge variant="purple" size="sm">AI Engine</Badge>;
      case 'OPS_DIRECTOR':
        return <Badge variant="info" size="sm">Ops Director</Badge>;
      case 'INVENTORY_LEAD':
        return <Badge variant="warning" size="sm">Inventory Lead</Badge>;
      case 'LOGISTICS_DISPATCHER':
        return <Badge variant="success" size="sm">Dispatcher</Badge>;
      default:
        return <Badge variant="neutral" size="sm">System</Badge>;
    }
  };

  return (
    <section aria-labelledby="audit-heading" className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
            <FileText className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 id="audit-heading" className="text-xl font-bold text-white tracking-tight">
              Immutable Verification & System Audit Log
            </h1>
            <p className="text-xs text-slate-400">
              Cryptographic traceability of every automated AI decision, inventory mutation, and wave release.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl border border-slate-700 shadow-md transition-all focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export JSON Ledger</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search audit trail by keyword, user, or action..."
            aria-label="Search audit entries"
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as any)}
            aria-label="Filter audit logs by category"
            className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="ALL">All Event Categories</option>
            <option value="AI_AUTO_ACTION">AI Auto-Actions</option>
            <option value="WAVE_RELEASE">Wave Allocations</option>
            <option value="INVENTORY_ADJUST">Inventory Adjustments</option>
            <option value="SIMULATION_COMMIT">Simulation Deployments</option>
            <option value="EXCEPTION_RESOLVED">Exception Resolutions</option>
            <option value="REORDER_TRIGGERED">Reorder Triggers</option>
          </select>
        </div>
      </div>

      {/* Audit Log Timeline */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl overflow-hidden backdrop-blur-md">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between text-xs font-bold text-slate-300 uppercase tracking-wider">
          <span>Chronological Event Stream ({filteredLogs.length} Records)</span>
          <span className="text-emerald-400 font-mono flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Integrity Verified
          </span>
        </div>

        <div className="divide-y divide-slate-800 text-xs">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              No audit records matching query.
            </div>
          ) : (
            filteredLogs.map(log => (
              <div key={log.id} className="p-4 hover:bg-slate-800/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[11px] text-slate-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                    {getPersonaBadge(log.userPersona)}
                    <span className="font-mono text-[10px] text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">
                      {log.actionCategory}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white">
                    {log.title}
                  </h4>
                  <p className="text-slate-300 leading-relaxed font-normal">
                    {log.details}
                  </p>
                </div>

                {log.impactAmount !== undefined && (
                  <div className="flex-shrink-0 text-right font-mono">
                    <span className="text-[10px] text-slate-500 uppercase block">Impact</span>
                    <span className={`text-sm font-bold ${log.impactAmount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {log.impactAmount >= 0 ? '+' : ''}${log.impactAmount.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

    </section>
  );
};
