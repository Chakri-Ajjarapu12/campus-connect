import React from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="border-b border-surface-border bg-surface-pure sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-brand-royal flex items-center justify-center text-white shadow-md">
            <Sparkles className="h-5 w-5 text-brand-sky" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-brand-navy">CampusConnect</span>
            <span className="hidden sm:inline-block ml-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-ice text-brand-royal border border-blue-200">
              v1.0 Dev
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span className="hidden sm:inline">Environment:</span>
            <span className="font-semibold text-brand-navy">Ready</span>
          </div>
        </div>
      </div>
    </header>
  );
};
