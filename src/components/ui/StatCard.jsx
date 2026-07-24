import React, { useState, useEffect } from 'react';

export default function StatCard({ title, value, icon: Icon, subtitle, trend, color = 'emerald', sourceTag }) {
  const [displayValue, setDisplayValue] = useState(0);

  // Animated Count-Up Effect on Mount / Value Change
  useEffect(() => {
    const numericTarget = typeof value === 'number' ? value : parseInt(value, 10);
    if (isNaN(numericTarget)) {
      setDisplayValue(value);
      return;
    }

    let start = 0;
    const duration = 600; // ms
    const stepTime = 30;
    const steps = duration / stepTime;
    const increment = numericTarget / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= numericTarget) {
        setDisplayValue(numericTarget);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.ceil(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [value]);

  const colorStyles = {
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30',
    blue: 'bg-slate-100 text-slate-700 dark:bg-slate-750 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    purple: 'bg-slate-100 text-slate-700 dark:bg-slate-750 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    amber: 'bg-slate-100 text-slate-700 dark:bg-slate-750 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  };

  return (
    <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-150 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {title}
          </span>
          {Icon && (
            <div className={`p-1.5 rounded-md border ${colorStyles[color] || colorStyles.emerald}`}>
              <Icon className="w-3.5 h-3.5" />
            </div>
          )}
        </div>

        <div className="mt-2.5 flex items-baseline justify-between">
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white tracking-tight">
            {typeof displayValue === 'number' ? displayValue.toLocaleString() : displayValue}
          </div>
          {trend && (
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 font-mono">
              {trend}
            </span>
          )}
        </div>
      </div>

      {(subtitle || sourceTag) && (
        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
          {subtitle && <span className="truncate">{subtitle}</span>}
          {sourceTag && (
            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-750 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 shrink-0 uppercase tracking-wider text-[9px]">
              {sourceTag}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

