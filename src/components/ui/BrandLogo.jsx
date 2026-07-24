import React from 'react';
import devoraqIcon from '../../assets/branding/devoraq-icon.png';

/**
 * Reusable Devoraq Brand Logo Component
 * Combines the clean extracted Devoraq D/Q symbol mark with crisp HTML text typography.
 */
export default function BrandLogo({
  size = 'md', // 'sm' | 'md' | 'lg'
  showTagline = true,
  className = '',
}) {
  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-11 h-11',
  };

  const titleSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Devoraq Brand Symbol Icon Container */}
      <div className={`${iconSizes[size]} rounded-lg bg-slate-900 dark:bg-slate-800 border border-slate-800 dark:border-slate-700 p-1 flex items-center justify-center shrink-0 shadow-2xs`}>
        <img
          src={devoraqIcon}
          alt="Devoraq Logo"
          className="w-full h-full object-contain"
        />
      </div>

      {/* Devoraq Typography Wordmark */}
      <div className="leading-none">
        <span className={`font-mono font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center ${titleSizes[size]}`}>
          Dev<span className="text-emerald-500 dark:text-emerald-400">oraq</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block mt-0.5 tracking-wide">
            Developer Intelligence Workspace
          </span>
        )}
      </div>
    </div>
  );
}
