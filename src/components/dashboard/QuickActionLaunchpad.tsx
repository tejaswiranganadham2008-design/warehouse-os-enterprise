import React from 'react';
import { 
  Zap, 
  Layers, 
  PackagePlus, 
  ShieldAlert 
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';

interface QuickActionLaunchpadProps {
  onOpenWaveModal: () => void;
  onOpenReorderModal: () => void;
  onOpenExceptionModal: () => void;
}

export const QuickActionLaunchpad: React.FC<QuickActionLaunchpadProps> = ({
  onOpenWaveModal,
  onOpenReorderModal,
  onOpenExceptionModal,
}) => {
  const { setActiveTab } = useWarehouse();

  return (
    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl backdrop-blur-md space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Zap className="w-4 h-4 text-blue-400" aria-hidden="true" />
          Rapid Dispatch & Operator Launchpad
        </h3>
        <span className="text-xs text-slate-400">1-Click operational controls</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        
        {/* Action 1: Release Wave */}
        <button
          onClick={onOpenWaveModal}
          className="p-3.5 rounded-xl bg-blue-950/40 hover:bg-blue-900/50 border border-blue-500/40 hover:border-blue-400 text-left transition-all group focus-visible:ring-2 focus-visible:ring-blue-400 outline-none"
        >
          <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400 w-fit mb-2 group-hover:scale-110 transition-transform">
            <Layers className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="text-xs font-bold text-white block">Release Wave</span>
          <span className="text-[10px] text-slate-400">FIFO vs Urgency engine</span>
        </button>

        {/* Action 2: Crisis AI Center */}
        <button
          onClick={() => setActiveTab('crisis-center')}
          className="p-3.5 rounded-xl bg-red-950/40 hover:bg-red-900/50 border border-red-500/40 hover:border-red-400 text-left transition-all group focus-visible:ring-2 focus-visible:ring-red-400 outline-none"
        >
          <div className="p-2 rounded-lg bg-red-500/20 text-red-400 w-fit mb-2 group-hover:scale-110 transition-transform">
            <Zap className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="text-xs font-bold text-white block">Crisis Triage</span>
          <span className="text-[10px] text-slate-400">Autonomous remediation</span>
        </button>

        {/* Action 3: Emergency PO */}
        <button
          onClick={onOpenReorderModal}
          className="p-3.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/50 border border-purple-500/40 hover:border-purple-400 text-left transition-all group focus-visible:ring-2 focus-visible:ring-purple-400 outline-none"
        >
          <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400 w-fit mb-2 group-hover:scale-110 transition-transform">
            <PackagePlus className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="text-xs font-bold text-white block">Emergency PO</span>
          <span className="text-[10px] text-slate-400">Expedited supplier replenishment</span>
        </button>

        {/* Action 4: Log Discrepancy */}
        <button
          onClick={onOpenExceptionModal}
          className="p-3.5 rounded-xl bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/40 hover:border-amber-400 text-left transition-all group focus-visible:ring-2 focus-visible:ring-amber-400 outline-none"
        >
          <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 w-fit mb-2 group-hover:scale-110 transition-transform">
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="text-xs font-bold text-white block">Log Exception</span>
          <span className="text-[10px] text-slate-400">Damaged / delayed ticket</span>
        </button>

      </div>
    </div>
  );
};
