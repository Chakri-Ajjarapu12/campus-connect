import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { HomePage } from '../pages/HomePage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path="*"
        element={
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
            <h2 className="text-2xl font-bold text-brand-navy">Page Not Found</h2>
            <p className="mt-2 text-slate-600">The requested development route does not exist.</p>
          </div>
        }
      />
    </Routes>
  );
};
