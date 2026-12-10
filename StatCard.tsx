import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: string;
  trendType?: 'positive' | 'negative' | 'neutral';
  color?: 'blue' | 'navy' | 'cyan' | 'green' | 'amber' | 'rose';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendType = 'positive',
  color = 'blue',
}) => {
  const iconColorClasses = {
    blue: 'bg-blue-50 text-bcet-blue',
    navy: 'bg-slate-100 text-bcet-navy',
    cyan: 'bg-cyan-50 text-bcet-cyan',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
  };

  const trendColorClasses = {
    positive: 'text-emerald-600 bg-emerald-50',
    negative: 'text-rose-600 bg-rose-50',
    neutral: 'text-slate-600 bg-slate-50',
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-bcet-muted">{title}</p>
          <h3 className="text-2xl font-bold text-bcet-text mt-1.5 tracking-tight">{value}</h3>
          {subtitle && <p className="text-xs text-bcet-muted mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-xl ${iconColorClasses[color]} flex-shrink-0`}>
          {icon}
        </div>
      </div>
      {trend && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center">
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${trendColorClasses[trendType]}`}
          >
            {trend}
          </span>
          <span className="text-xs text-bcet-muted ml-2">vs. previous session</span>
        </div>
      )}
    </div>
  );
};
