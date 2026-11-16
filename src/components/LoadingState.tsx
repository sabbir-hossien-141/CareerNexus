import React from 'react';
import { Loader2 } from 'lucide-react';

interface Props {
  message?: string;
  count?: number;
}

export const LoadingState: React.FC<Props> = ({ message = 'Loading CareerNexus data...', count = 3 }) => {
  return (
    <div className="space-y-4 py-8">
      <div className="flex items-center justify-center gap-2 text-slate-500 text-xs font-medium">
        <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
        <span>{message}</span>
      </div>

      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-4 bg-slate-200 rounded w-1/3" />
              <div className="h-4 bg-slate-200 rounded w-16" />
            </div>
            <div className="h-3 bg-slate-100 rounded w-2/3" />
            <div className="flex gap-2 pt-2">
              <div className="h-5 bg-slate-100 rounded w-16" />
              <div className="h-5 bg-slate-100 rounded w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
