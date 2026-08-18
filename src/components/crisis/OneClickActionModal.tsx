import React from 'react';
import { 
  ShieldCheck, 
  DollarSign, 
  CheckCircle2, 
  ArrowRight, 
  Layers, 
  Sparkles 
} from 'lucide-react';
import { AIRecommendation } from '../../types/crisis';
import { Modal } from '../common/Modal';

interface OneClickActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  recommendation: AIRecommendation | null;
  onConfirmExecute: (recId: string) => void;
}

export const OneClickActionModal: React.FC<OneClickActionModalProps> = ({
  isOpen,
  onClose,
  recommendation,
  onConfirmExecute,
}) => {
  if (!recommendation) return null;

  const revenueProtected = recommendation.payload.revenueProtected || 10000;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Autonomous Resolution Execution"
      description="Review AI remediation action and simulated operational impacts prior to dispatch."
      maxWidth="lg"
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
              onConfirmExecute(recommendation.id);
              onClose();
            }}
            aria-label={`Confirm and execute ${recommendation.title}`}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Confirm & Execute Resolution</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Title Card */}
        <div className="p-4 rounded-xl bg-slate-950/80 border border-blue-500/30">
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-blue-400" aria-hidden="true" />
            Target Action
          </div>
          <p className="text-sm font-bold text-white">
            {recommendation.title}
          </p>
        </div>

        {/* Impact Scorecard */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-emerald-500/30">
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold mb-1">
              <DollarSign className="w-4 h-4" aria-hidden="true" />
              Revenue Protected
            </div>
            <div className="text-xl font-bold font-mono text-white">
              ${revenueProtected.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Avoids contractual SLA breach</p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-purple-500/30">
            <div className="flex items-center gap-1.5 text-xs text-purple-400 font-semibold mb-1">
              <Layers className="w-4 h-4" aria-hidden="true" />
              Confidence Rating
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {recommendation.confidenceScore}%
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">High-confidence multi-agent plan</p>
          </div>
        </div>

        {/* Action Steps */}
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2.5">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Automated Execution Steps:
          </h4>
          <ul className="text-xs text-slate-300 space-y-2">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>{recommendation.recommendedAction}</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>Update real-time inventory ledger and reserved allocations.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>Log immutable verification stamp in System Audit Ledger.</span>
            </li>
          </ul>
        </div>
      </div>
    </Modal>
  );
};
