import React from 'react';
import { ShieldCheck, Lock, Clock, FileText } from 'lucide-react';
import {
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  EmptyState,
} from '../components/ui';

export const ProviderEscrowPage: React.FC = () => {
  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="Escrow & Balance Reservations"
        description="Monitor active balance reservations encumbered for in-progress student tasks and review fee liabilities."
        breadcrumbs={[
          { label: 'Workspace', to: '/dashboard/provider' },
          { label: 'Escrow Holdings', current: true },
        ]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs uppercase font-bold tracking-wider text-slate-500">
                Total Reserved Funds
              </span>
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">$0.00</p>
              <span className="text-[11px] text-brand-blue font-medium">
                Encumbered for in-progress tasks
              </span>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-brand-ice text-brand-blue flex items-center justify-center shrink-0">
              <Lock className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs uppercase font-bold tracking-wider text-slate-500">
                Active Contracts
              </span>
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">0</p>
              <span className="text-[11px] text-slate-400 font-medium">
                Assignments currently active
              </span>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <Clock className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs uppercase font-bold tracking-wider text-slate-500">
                Settled Liabilities
              </span>
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">$0.00</p>
              <span className="text-[11px] text-emerald-600 font-medium">
                Disbursed to student earners
              </span>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Escrow Holding Records</CardTitle>
          <CardDescription>
            Itemized breakdown of task balance reservations, platform fee holds, and disbursement
            states.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <EmptyState
            icon={<FileText className="h-8 w-8 text-brand-blue" />}
            title="Escrow Ledger Synchronized"
            description="You do not have any active balance reservations. When you accept an applicant for a posted task, the task budget is reserved here until completion."
          />
        </CardContent>
      </Card>
    </div>
  );
};
