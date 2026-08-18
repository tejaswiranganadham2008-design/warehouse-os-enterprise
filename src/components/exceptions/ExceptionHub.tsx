import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  DollarSign
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { ExceptionTicket, ExceptionStatus } from '../../types/exception';
import { Badge } from '../common/Badge';
import { MetricCard } from '../common/MetricCard';
import { LogExceptionModal } from './LogExceptionModal';

export const ExceptionHub: React.FC = () => {
  const { exceptions, resolveException } = useWarehouse();

  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | ExceptionStatus>('ALL');

  const openTickets = exceptions.filter(e => e.status !== 'RESOLVED');
  const resolvedTickets = exceptions.filter(e => e.status === 'RESOLVED');

  const totalOpenFinancialImpact = openTickets.reduce((sum, e) => sum + e.financialImpact, 0);

  const filteredTickets = exceptions.filter(t => {
    if (statusFilter === 'ALL') return true;
    return t.status === statusFilter;
  });

  const handleQuickResolve = (ticket: ExceptionTicket) => {
    let action = 'Scrap approved & insurance claim filed';
    if (ticket.type === 'DELAYED_CARRIER') {
      action = 'Filed carrier SLA delay rebate claim ($3,500 rebate)';
    } else if (ticket.type === 'MISSING_STOCK') {
      action = 'Ledger count adjusted and verified by QA supervisor';
    }
    resolveException(ticket.id, action);
  };

  return (
    <section aria-labelledby="exceptions-heading" className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 id="exceptions-heading" className="text-xl font-bold text-white tracking-tight">
              Warehouse Exception Hub & Discrepancy Workflows
            </h1>
            <p className="text-xs text-slate-400">
              Audit and remediate damaged goods scrap, carrier freight delays, and missing stock adjustments.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsLogModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-rose-500/25 transition-all focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Log Exception Ticket</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard
          title="Open Exceptions"
          value={openTickets.length}
          subtitle={`${resolvedTickets.length} tickets resolved today`}
          icon={AlertCircle}
          iconColor="text-rose-400"
          statusColor={openTickets.length > 0 ? 'rose' : 'emerald'}
        />

        <MetricCard
          title="Financial Leakage at Risk"
          value={`$${totalOpenFinancialImpact.toLocaleString()}`}
          subtitle="Scrap, delay penalties & write-offs"
          icon={DollarSign}
          iconColor="text-amber-400"
          statusColor="amber"
        />

        <MetricCard
          title="Resolution Rate"
          value={`${exceptions.length > 0 ? Math.round((resolvedTickets.length / exceptions.length) * 100) : 100}%`}
          subtitle="Average time: 42 minutes"
          icon={CheckCircle2}
          iconColor="text-emerald-400"
          statusColor="emerald"
        />
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md flex items-center justify-between">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Exception Tickets ({filteredTickets.length})
        </span>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Status:</span>
          {(['ALL', 'OPEN', 'INVESTIGATING', 'RESOLVED'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Exception Cards Feed */}
      <div className="space-y-4">
        {filteredTickets.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
            No exception tickets found for this filter.
          </div>
        ) : (
          filteredTickets.map(ticket => (
            <div
              key={ticket.id}
              className={`p-5 rounded-2xl border shadow-lg backdrop-blur-md transition-all ${
                ticket.status === 'RESOLVED'
                  ? 'bg-slate-900/40 border-emerald-500/30 opacity-80'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-blue-400">
                      {ticket.ticketNumber}
                    </span>
                    <Badge variant={ticket.severity === 'CRITICAL' ? 'critical' : ticket.severity === 'HIGH' ? 'danger' : 'warning'} size="sm">
                      {ticket.severity}
                    </Badge>
                    <span className="text-xs text-slate-400">
                      {ticket.type.replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white">
                    {ticket.description}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 block uppercase">Financial Impact</span>
                    <span className="font-mono font-bold text-rose-400 text-sm">
                      ${ticket.financialImpact.toLocaleString()}
                    </span>
                  </div>

                  {ticket.status !== 'RESOLVED' ? (
                    <button
                      onClick={() => handleQuickResolve(ticket)}
                      aria-label={`Resolve exception ticket ${ticket.ticketNumber}`}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Resolve & Recover</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/20 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Resolved
                    </span>
                  )}
                </div>
              </div>

              {/* Metadata details */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 text-xs text-slate-400 font-mono">
                <div>Reported By: <span className="text-white">{ticket.reportedBy}</span></div>
                <div>Units Affected: <span className="text-white font-bold">{ticket.quantityAffected}</span></div>
                {ticket.skuCode && <div>SKU: <span className="text-blue-400">{ticket.skuCode}</span></div>}
                {ticket.orderNumber && <div>Order: <span className="text-blue-400">{ticket.orderNumber}</span></div>}
              </div>

              {ticket.resolutionAction && (
                <div className="mt-3 p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-300">
                  <span className="font-bold">Resolution Action: </span>{ticket.resolutionAction}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Log Modal */}
      <LogExceptionModal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
      />

    </section>
  );
};
