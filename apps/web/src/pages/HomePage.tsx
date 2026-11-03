import React, { useState, useEffect } from 'react';
import { CheckCircle2, Server, Globe, Cpu, Layers } from 'lucide-react';

export const HomePage: React.FC = () => {
  const [apiHealth, setApiHealth] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [healthTimestamp, setHealthTimestamp] = useState<string | null>(null);

  useEffect(() => {
    // Attempt health check probe to verify proxy
    fetch('/api/v1/health')
      .then((res) => {
        if (!res.ok) throw new Error('Health probe returned non-200');
        return res.json();
      })
      .then((data) => {
        if (data.success && data.data?.status === 'healthy') {
          setApiHealth('connected');
          setHealthTimestamp(data.data.timestamp);
        } else {
          setApiHealth('disconnected');
        }
      })
      .catch(() => {
        setApiHealth('disconnected');
      });
  }, []);

  return (
    <div className="flex-1 max-w-5xl mx-auto px-4 py-12 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="text-center space-y-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-brand-royal text-xs font-semibold">
          <span className="flex h-2 w-2 rounded-full bg-brand-blue animate-pulse" />
          <span>Prompt 2 Foundation Live</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-brand-navy">
          CampusConnect
        </h1>

        <p className="text-xl sm:text-2xl font-medium text-brand-royal">Student Task Marketplace</p>

        <p className="max-w-2xl mx-auto text-base text-slate-600">
          Development environment is running.
        </p>

        {/* Status card */}
        <div className="mt-8 max-w-xl mx-auto bg-surface-card border border-surface-border rounded-2xl shadow-sm p-6 text-left">
          <div className="flex items-center justify-between pb-4 border-b border-surface-border">
            <div className="flex items-center space-x-3">
              <div className="h-3 w-3 rounded-full bg-emerald-500" />
              <h2 className="text-sm font-bold text-brand-navy uppercase tracking-wider">
                Environment Initialization
              </h2>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              Operational
            </span>
          </div>

          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between text-slate-700">
              <span className="flex items-center space-x-2">
                <Globe className="h-4 w-4 text-brand-royal" />
                <span>Frontend Client:</span>
              </span>
              <span className="font-semibold text-brand-navy">React 18 + Vite (Port 5173)</span>
            </div>

            <div className="flex items-center justify-between text-slate-700">
              <span className="flex items-center space-x-2">
                <Server className="h-4 w-4 text-brand-royal" />
                <span>Backend REST API:</span>
              </span>
              <span className="font-semibold text-brand-navy">Express + Node.js (Port 5000)</span>
            </div>

            <div className="flex items-center justify-between text-slate-700">
              <span className="flex items-center space-x-2">
                <Layers className="h-4 w-4 text-brand-royal" />
                <span>Monorepo Tooling:</span>
              </span>
              <span className="font-semibold text-brand-navy">
                NPM Workspaces + TypeScript Strict
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-700">
              <span className="flex items-center space-x-2">
                <Cpu className="h-4 w-4 text-brand-royal" />
                <span>API Gateway Probe:</span>
              </span>
              <span className="font-semibold">
                {apiHealth === 'checking' && (
                  <span className="text-amber-600 font-medium">Checking /api/v1/health...</span>
                )}
                {apiHealth === 'connected' && (
                  <span className="text-emerald-600 font-medium flex items-center space-x-1">
                    <CheckCircle2 className="h-4 w-4 inline" />
                    <span>
                      Connected (
                      {healthTimestamp ? new Date(healthTimestamp).toLocaleTimeString() : 'Live'})
                    </span>
                  </span>
                )}
                {apiHealth === 'disconnected' && (
                  <span className="text-slate-500 font-medium">
                    Backend Ready (Start with npm run dev)
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
