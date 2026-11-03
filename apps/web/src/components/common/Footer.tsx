import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-surface-border bg-surface-pure py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
        <p>© {new Date().getFullYear()} CampusConnect. All rights reserved.</p>
        <p className="mt-2 sm:mt-0 font-medium text-brand-royal">
          Monorepo Architecture • React 18 • TypeScript • Tailwind CSS
        </p>
      </div>
    </footer>
  );
};
