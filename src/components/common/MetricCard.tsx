import React, { ReactNode } from 'react';
import { clsx } from 'clsx';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  iconColor?: string;
  trend?: {
    value: string;
    isPositive: boolean;
    label?: string;
  };
  statusColor?: 'emerald' | 'amber' | 'rose' | 'blue' | 'purple' | 'slate';
  extraContent?: ReactNode;
  className?: string;
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = 'text-blue-400',
  trend,
  statusColor = 'slate',
  extraContent,
  className,
  onClick,
}) => {
  const borderHighlight = {
    emerald: 'border-emerald-500/30 hover:border-emerald-500/50 group-hover:shadow-emerald-900/20',
    amber: 'border-amber-500/30 hover:border-amber-500/50 group-hover:shadow-amber-900/20',
    rose: 'border-rose-500/30 hover:border-rose-500/50 group-hover:shadow-rose-900/20',
    blue: 'border-blue-500/30 hover:border-blue-500/50 group-hover:shadow-blue-900/20',
    purple: 'border-purple-500/30 hover:border-purple-500/50 group-hover:shadow-purple-900/20',
    slate: 'border-slate-800 hover:border-slate-700',
  };

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : 'region'}
      tabIndex={onClick ? 0 : undefined}
      aria-label={`${title}: ${value}`}
      className={clsx(
        'relative group rounded-xl p-4 bg-slate-900/80 backdrop-blur-md border shadow-lg transition-all duration-200',
        borderHighlight[statusColor],
        onClick && 'cursor-pointer hover:scale-[1.01] focus-visible:ring-2 focus-visible:ring-blue-400 outline-none',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <div className="text-2xl font-bold tracking-tight text-white font-mono">
            {value}
          </div>
          {subtitle && (
            <p className="text-xs text-slate-400">
              {subtitle}
            </p>
          )}
        </div>

        {Icon && (
          <div className={clsx('p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/50', iconColor)}>
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-xs">
          <span
            className={clsx(
              'font-semibold flex items-center gap-1',
              trend.isPositive ? 'text-emerald-400' : 'text-rose-400'
            )}
          >
            {trend.isPositive ? '↑' : '↓'} {trend.value}
          </span>
          {trend.label && <span className="text-slate-500">{trend.label}</span>}
        </div>
      )}

      {extraContent && <div className="mt-3">{extraContent}</div>}
    </div>
  );
};
