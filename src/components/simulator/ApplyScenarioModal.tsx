import React from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  TrendingUp, 
  DollarSign 
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { SimulationParams, ScenarioDiff } from '../../types/simulation';

interface ApplyScenarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  params: SimulationParams;
  diff: ScenarioDiff;
  onConfirm: () => void;
}

export const ApplyScenarioModal: React.FC<ApplyScenarioModalProps> = ({
  isOpen,
  onClose,
  params,
  diff,
  onConfirm,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Deploy Scenario to Live Warehouse Operations"
      description="Commit the simulated workforce, courier routing, and priority allocation policies to active execution."
      maxWidth="md"
      footer={
        <div className="flex items-center justify-between w-full">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            aria-label="Confirm and deploy scenario to live operations"
            className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/25 transition-all"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Deploy to Live Floor</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Summary Card */}
        <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/30 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-purple-300 uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-purple-400" aria-hidden="true" />
            Configured Policies to Apply
          </div>
          <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
            <li>Workforce Scaling: <span className="font-semibold text-white">+{params.workforceIncreasePct}% extra shift capacity</span></li>
            <li>Overtime Shift: <span className="font-semibold text-white">{params.overtimeHours} hours</span></li>
            <li>Carrier Routing: <span className="font-semibold text-white">{params.courierTier}</span></li>
            <li>Stock Allocation Mode: <span className="font-semibold text-white">{params.stockPriorityMode}</span></li>
          </ul>
        </div>

        {/* Expected Net Impact */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-emerald-500/30">
            <div className="text-xs text-emerald-400 font-semibold mb-1 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5" aria-hidden="true" />
              Net Profit Delta
            </div>
            <div className="text-lg font-bold font-mono text-white">
              {diff.simulated.netProfitDelta >= 0 ? '+' : ''}${diff.simulated.netProfitDelta.toLocaleString()}
            </div>
            <p className="text-[10px] text-slate-400">ROI: {diff.simulated.roiRatio}x</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-blue-500/30">
            <div className="text-xs text-blue-400 font-semibold mb-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              SLA Compliance
            </div>
            <div className="text-lg font-bold font-mono text-white">
              {diff.simulated.slaCompliancePct}%
            </div>
            <p className="text-[10px] text-slate-400">
              +{diff.deltaSlaCompliance}% vs baseline
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
};
