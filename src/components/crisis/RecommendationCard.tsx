import React from 'react';
import { 
  AlertCircle, 
  TrendingDown, 
  Zap, 
  CheckCircle2, 
  ArrowRight
} from 'lucide-react';
import { clsx } from 'clsx';
import { AIRecommendation } from '../../types/crisis';
import { Badge } from '../common/Badge';

interface RecommendationCardProps {
  recommendation: AIRecommendation;
  onExecute: (rec: AIRecommendation) => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  onExecute,
}) => {
  const isExecuted = recommendation.isExecuted;

  const severityBadge = {
    CRITICAL: 'critical' as const,
    HIGH: 'danger' as const,
    MODERATE: 'warning' as const,
    LOW: 'info' as const,
  }[recommendation.severity];

  return (
    <div
      className={clsx(
        'relative rounded-2xl p-6 border shadow-xl backdrop-blur-md transition-all duration-300',
        isExecuted
          ? 'bg-slate-900/50 border-emerald-500/40 opacity-80'
          : recommendation.severity === 'CRITICAL'
          ? 'bg-gradient-to-b from-slate-900/90 to-red-950/20 border-red-500/40 hover:border-red-500/60 shadow-red-950/30'
          : 'bg-gradient-to-b from-slate-900/90 to-slate-950/40 border-slate-700/70 hover:border-blue-500/50'
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant={severityBadge} pulse={!isExecuted && recommendation.severity === 'CRITICAL'}>
              {recommendation.severity} SEVERITY
            </Badge>
            <span className="text-xs text-blue-400 font-mono font-medium">
              Confidence: {recommendation.confidenceScore}%
            </span>
          </div>
          <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            {recommendation.title}
          </h3>
        </div>

        {isExecuted ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Remediated
          </span>
        ) : (
          <button
            onClick={() => onExecute(recommendation)}
            aria-label={`Execute AI recommendation: ${recommendation.title}`}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-blue-400 outline-none"
          >
            <Zap className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>1-Click Execute</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* 3-Question Framework Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
        
        {/* Question 1: What is wrong? */}
        <div className="rounded-xl p-4 bg-slate-950/60 border border-slate-800/80 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-rose-400 uppercase tracking-wider">
            <AlertCircle className="w-4 h-4 text-rose-400" aria-hidden="true" />
            <span>1. What is Wrong?</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-normal">
            {recommendation.whatIsWrong}
          </p>
        </div>

        {/* Question 2: Why does it matter? */}
        <div className="rounded-xl p-4 bg-slate-950/60 border border-slate-800/80 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
            <TrendingDown className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <span>2. Why Does It Matter?</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-normal">
            {recommendation.whyItMatters}
          </p>
        </div>

        {/* Question 3: Recommended Action & Result */}
        <div className="rounded-xl p-4 bg-slate-950/60 border border-blue-900/40 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider">
            <Zap className="w-4 h-4 text-blue-400" aria-hidden="true" />
            <span>3. Recommended Action</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-normal">
            {recommendation.recommendedAction}
          </p>
          <div className="pt-2 border-t border-slate-800 text-[11px] text-emerald-400 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            <span>Expected: {recommendation.expectedOutcome}</span>
          </div>
        </div>

      </div>
    </div>
  );
};
