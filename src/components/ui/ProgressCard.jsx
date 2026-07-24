import React from 'react';

export default function ProgressCard({ label, count, total, color = 'emerald' }) {
  const percentage = total > 0 ? Math.min(100, Math.round((count / total) * 100)) : 0;

  const barColors = {
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>
        <span className="font-mono text-slate-500 dark:text-slate-400">
          {count} {total ? `/ ${total}` : ''} ({percentage}%)
        </span>
      </div>
      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColors[color] || 'bg-emerald-500'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
