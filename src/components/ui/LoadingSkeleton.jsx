import React from 'react';

export function StatCardSkeleton() {
  return (
    <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
      <div className="flex justify-between items-center">
        <div className="h-3 w-24 skeleton rounded" />
        <div className="h-8 w-8 skeleton rounded-lg" />
      </div>
      <div className="h-8 w-16 skeleton rounded" />
      <div className="h-3 w-32 skeleton rounded" />
    </div>
  );
}

export function TableRowSkeleton() {
  return (
    <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
      <div className="space-y-1.5 flex-1">
        <div className="h-4 w-40 skeleton rounded" />
        <div className="h-3 w-64 skeleton rounded" />
      </div>
      <div className="h-6 w-16 skeleton rounded-full" />
    </div>
  );
}

export default function LoadingSkeleton({ type = 'card' }) {
  if (type === 'stat') return <StatCardSkeleton />;
  if (type === 'row') return <TableRowSkeleton />;
  return (
    <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
      <div className="h-5 w-48 skeleton rounded" />
      <div className="h-32 w-full skeleton rounded-lg" />
      <div className="flex gap-2">
        <div className="h-4 w-20 skeleton rounded" />
        <div className="h-4 w-20 skeleton rounded" />
      </div>
    </div>
  );
}
