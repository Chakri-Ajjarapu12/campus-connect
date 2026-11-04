import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { PageHeader, Badge } from '../components/ui';

interface DisputeCase {
  id: string;
  taskTitle: string;
  seeker: string;
  provider: string;
  escrowAmount: number;
  reason: string;
  openedDaysAgo: number;
  status: 'OPEN' | 'RESOLVED';
  resolution?: string;
}

export const AdminDisputesPage: React.FC = () => {
  const [cases, setCases] = useState<DisputeCase[]>([
    {
      id: 'DISP-801',
      taskTitle: 'Full-Stack React Native Prototype for Campus Delivery',
      seeker: 'Jordan Lee (Student Seeker)',
      provider: 'Startup Incubator Lab (Provider)',
      escrowAmount: 350.0,
      reason:
        'Provider claims deliverables were missing camera scanning module; Seeker claims scope was added after agreement.',
      openedDaysAgo: 2,
      status: 'OPEN',
    },
    {
      id: 'DISP-802',
      taskTitle: 'Statistical Regression Analysis on Survey Data',
      seeker: 'Chloe Zhang (Student Seeker)',
      provider: 'Prof. Miller (Provider)',
      escrowAmount: 180.0,
      reason: 'Deadlines missed by 5 days without advance notification.',
      openedDaysAgo: 4,
      status: 'OPEN',
    },
  ]);

  const handleResolve = (id: string, decision: string) => {
    setCases(
      cases.map((c) => (c.id === id ? { ...c, status: 'RESOLVED', resolution: decision } : c)),
    );
  };

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="Dispute Arbitration Chamber"
        description="Arbitrate contested contracts, review evidence dossiers, and issue binding double-entry escrow settlements."
        badge={
          <Badge variant="danger" size="md">
            Arbitration Authority
          </Badge>
        }
        breadcrumbs={[
          { label: 'Admin', to: '/admin' },
          { label: 'Disputes', current: true },
        ]}
      />

      <div className="space-y-4">
        {cases.map((dispute) => (
          <div
            key={dispute.id}
            className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono font-bold text-rose-400">{dispute.id}</span>
                  <Badge variant={dispute.status === 'OPEN' ? 'danger' : 'success'} size="sm">
                    {dispute.status === 'OPEN' ? 'Pending Ruling' : 'Arbitrated'}
                  </Badge>
                </div>
                <h3 className="text-base font-bold text-white">{dispute.taskTitle}</h3>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400">Escrow Locked in Custody</span>
                <p className="text-xl font-extrabold text-amber-400">
                  ${dispute.escrowAmount.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  Assigned Student Seeker
                </span>
                <p className="font-semibold text-white">{dispute.seeker}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  Task Provider / Client
                </span>
                <p className="font-semibold text-white">{dispute.provider}</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 space-y-1 text-xs">
              <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                Dispute Statement & Evidence Summary
              </span>
              <p className="text-slate-300 leading-relaxed">{dispute.reason}</p>
            </div>

            {dispute.status === 'OPEN' ? (
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80">
                <span className="text-xs text-slate-500">Select binding ledger settlement:</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleResolve(dispute.id, '100% Disbursed to Seeker')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Release 100% to Student
                  </button>
                  <button
                    onClick={() => handleResolve(dispute.id, '50% Split Disbursement')}
                    className="px-3 py-1.5 rounded-xl bg-amber-600/20 text-amber-300 hover:bg-amber-600/30 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Split 50% / 50%
                  </button>
                  <button
                    onClick={() => handleResolve(dispute.id, '100% Refunded to Provider')}
                    className="px-3 py-1.5 rounded-xl bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Refund 100% to Provider
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Arbitration Ruling Executed: {dispute.resolution}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
