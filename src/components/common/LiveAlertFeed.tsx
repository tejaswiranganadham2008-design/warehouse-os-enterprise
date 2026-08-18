import React from 'react';
import { Bell, Info } from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';

export const LiveAlertFeed: React.FC = () => {
  const { liveAnnouncement, crisisIssues } = useWarehouse();
  const activeCrisisCount = crisisIssues.filter(c => c.status === 'ACTIVE').length;

  return (
    <aside
      aria-label="Live System Telemetry Feed"
      className="bg-slate-950/90 border-b border-slate-800/80 px-4 py-2 text-xs flex items-center justify-between gap-4 text-slate-300 select-none sticky top-16 z-30 backdrop-blur-md"
    >
      <div className="flex items-center gap-2.5 overflow-hidden">
        <span className="flex h-2 w-2 relative flex-shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span className="font-semibold text-slate-400 uppercase tracking-wider flex-shrink-0 flex items-center gap-1">
          <Info className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
          Live Telemetry:
        </span>
        {/* Dynamic screen reader live region */}
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="truncate text-slate-200 font-mono"
        >
          {liveAnnouncement}
        </p>
      </div>

      {activeCrisisCount > 0 && (
        <div className="flex-shrink-0 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse">
            <Bell className="w-3 h-3 text-rose-400" aria-hidden="true" />
            {activeCrisisCount} Active Crisis Issue{activeCrisisCount > 1 ? 's' : ''}
          </span>
        </div>
      )}
    </aside>
  );
};
