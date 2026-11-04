import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, Lock, Clock, FileText, AlertCircle, RefreshCw, Info } from 'lucide-react';
import {
  PageHeader,
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  EmptyState,
} from '../components/ui';
import { financialService } from '../services/financialService';
import { ProviderEscrowOverviewDTO, EscrowStatus } from '@campusconnect/shared';

export const ProviderEscrowPage: React.FC = () => {
  const [data, setData] = useState<ProviderEscrowOverviewDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEscrow = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const overview = await financialService.getProviderEscrow();
      setData(overview);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load escrow overview');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEscrow();
  }, [loadEscrow]);

  const totalReserved = typeof data?.totalReservedFunds === 'number' ? data.totalReservedFunds : 0;
  const activeContracts =
    typeof data?.activeContractsCount === 'number' ? data.activeContractsCount : 0;
  const settled = typeof data?.settledLiabilities === 'number' ? data.settledLiabilities : 0;
  const holdings = Array.isArray(data?.holdings) ? data.holdings : [];

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="Escrow & Balance Reservations"
        description="Monitor active balance reservations encumbered for in-progress student tasks and review fee liabilities."
        breadcrumbs={[
          { label: 'Workspace', to: '/dashboard/provider' },
          { label: 'Escrow Holdings', current: true },
        ]}
        action={
          <Button
            variant="outline"
            size="md"
            leftIcon={<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />}
            onClick={loadEscrow}
            disabled={loading}
          >
            Refresh
          </Button>
        }
      />

      {/* Gateway Preparation Mode Banner */}
      <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start space-x-3 text-sm text-blue-800">
        <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-blue-900">Payment Architecture in Preparation Mode</p>
          <p className="text-xs text-blue-700 leading-relaxed">
            Escrow balances are reserved and held in double-entry liability accounts until work is
            approved. External payment gateways are operating in preparation mode; financial state
            transitions are verified in the database without moving live funds.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between text-sm text-red-800">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={loadEscrow}>
            Retry
          </Button>
        </div>
      )}

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs uppercase font-bold tracking-wider text-slate-500">
                Total Reserved Funds
              </span>
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">
                ${totalReserved.toFixed(2)}
              </p>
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
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">
                {activeContracts}
              </p>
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
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">
                ${settled.toFixed(2)}
              </p>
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

      {/* Escrow Holdings Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Escrow Holding Records</CardTitle>
              <CardDescription>
                Itemized breakdown of task balance reservations, platform fee holds, and
                disbursement states.
              </CardDescription>
            </div>
            <Badge variant="default" size="sm">
              Double-Entry Protected
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0 sm:p-6">
          {loading ? (
            <div className="p-8 text-center text-slate-500 text-sm">Loading escrow holdings...</div>
          ) : holdings.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={<FileText className="h-8 w-8 text-brand-blue" />}
                title="Escrow Ledger Synchronized"
                description="You do not have any active balance reservations. When you accept an applicant for a posted task, the task budget is reserved here until completion."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    <th className="py-3 px-4">Task</th>
                    <th className="py-3 px-4">Student Worker</th>
                    <th className="py-3 px-4">Gross Budget</th>
                    <th className="py-3 px-4">Platform Fee (10%)</th>
                    <th className="py-3 px-4">Net Payout</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Reserved Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {holdings.map((h) => (
                    <tr key={h.id} className="hover:bg-slate-50/75 transition-colors">
                      <td className="py-3 px-4 font-medium text-slate-900">
                        {h.taskTitle || `Task #${h.taskId.slice(0, 8)}`}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {h.seekerName ||
                          (h.seekerId ? `Worker #${h.seekerId.slice(0, 8)}` : 'Unassigned')}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        ${h.grossAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">
                        ${h.platformFee.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 font-bold text-emerald-600">
                        ${h.netAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            h.status === EscrowStatus.RELEASED
                              ? 'success'
                              : h.status === EscrowStatus.RESERVED
                                ? 'primary'
                                : h.status === EscrowStatus.REFUNDED
                                  ? 'neutral'
                                  : 'warning'
                          }
                          size="sm"
                        >
                          {h.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(h.reservedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
