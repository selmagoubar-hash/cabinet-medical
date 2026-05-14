import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

export default function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  helper,
  colorClass = 'text-primary',
  bgClass = 'bg-primary/10',
}) {
  const positive = !trend || trend.startsWith('+') || trend.includes('semaine') || trend.includes('jour');

  return (
    <div className="care-card p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-text-secondary">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-text-primary">{value}</p>
        </div>
        {Icon && (
          <div className={`rounded-2xl p-3 ${bgClass}`}>
            <Icon className={`h-6 w-6 ${colorClass}`} />
          </div>
        )}
      </div>
      {(trend || helper) && (
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
          {trend && (
            <span className={`inline-flex items-center gap-1 font-semibold ${positive ? 'text-success' : 'text-danger'}`}>
              {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
              {trend}
            </span>
          )}
          {helper && <span className="text-text-secondary">{helper}</span>}
        </div>
      )}
    </div>
  );
}
