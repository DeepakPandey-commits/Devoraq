import React from 'react';
import { Target, Award, Zap, Crown, Flame, ShieldAlert, Compass, Lock } from 'lucide-react';

const ICON_MAP = {
  Target,
  Award,
  Zap,
  Crown,
  Flame,
  ShieldAlert,
  Compass,
};

export default function AchievementBadge({ title, description, iconName, unlocked }) {
  const IconComponent = ICON_MAP[iconName] || Award;

  return (
    <div
      className={`p-3.5 rounded-xl border transition-all duration-200 flex items-start gap-3 ${
        unlocked
          ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/80 text-slate-900 dark:text-white'
          : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 opacity-60'
      }`}
    >
      <div
        className={`p-2 rounded-lg shrink-0 mt-0.5 ${
          unlocked
            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/80 dark:text-emerald-300'
            : 'bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
        }`}
      >
        {unlocked ? <IconComponent className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
      </div>
      <div>
        <div className="flex items-center gap-1.5">
          <h4 className="text-xs font-bold leading-tight">{title}</h4>
          {unlocked ? (
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-semibold border border-emerald-200 dark:border-emerald-800">
              UNLOCKED
            </span>
          ) : (
            <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold">
              LOCKED
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
          {description}
        </p>
      </div>
    </div>
  );
}
