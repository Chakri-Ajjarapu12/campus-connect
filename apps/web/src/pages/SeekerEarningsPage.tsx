import React, { useState, useEffect, useCallback } from 'react';
import {
  Wallet,
  Clock,
  TrendingUp,
  CreditCard,
  FileText,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Info,
} from 'lucide-react';
import {
  PageHeader,
  Button,
  Badge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  EmptyState,
  Modal,
  FormField,
  Input,
  Select,
} from '../components/ui';
import { financialService } from '../services/financialService';
import { SeekerEarningsOverviewDTO, PayoutStatus, LedgerDirection } from '@campusconnect/shared';

export const SeekerEarningsPage: React.FC = () => {
  const [data, setData] = useState<SeekerEarningsOverviewDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Payout modal state
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('10.00');
  const [payoutMethod, setPayoutMethod] = useState<'DIRECT_DEPOSIT' | 'VENMO' | 'ZELLE'>(
    'DIRECT_DEPOSIT',
  );
  const [bankName, setBankName] = useState('Campus Credit Union');
  const [accountNumber, setAccountNumber] = useState('12345678');
  const [routingNumber, setRoutingNumber] = useState('123456789');
  const [handleOrEmail, setHandleOrEmail] = useState('');
  const [isSubmittingPayout, setIsSubmittingPayout] = useState(false);
  const [payoutSuccessMsg, setPayoutSuccessMsg] = useState<string | null>(null);
  const [payoutError, setPayoutError] = useState<string | null>(null);

  const loadEarnings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const overview = await financialService.getSeekerEarnings();
      setData(overview);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load earnings overview');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEarnings();
  }, [loadEarnings]);

  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayoutError(null);
    setPayoutSuccessMsg(null);

    const amountNum = parseFloat(payoutAmount);
    if (isNaN(amountNum) || amountNum < 10) {
      setPayoutError('Minimum withdrawal amount is $10.00');
      return;
    }

    if (data && amountNum > data.availableToWithdraw) {
      setPayoutError(
        `Withdrawal amount ($${amountNum.toFixed(2)}) exceeds available balance ($${data.availableToWithdraw.toFixed(2)})`,
      );
      return;
    }

    try {
      setIsSubmittingPayout(true);
      const destinationDetails = {
        method: payoutMethod,
        bankName: payoutMethod === 'DIRECT_DEPOSIT' ? bankName : undefined,
        accountLast4: payoutMethod === 'DIRECT_DEPOSIT' ? accountNumber.slice(-4) : undefined,
        routingNumberMasked:
          payoutMethod === 'DIRECT_DEPOSIT' ? `*****${routingNumber.slice(-4)}` : undefined,
        handleOrEmail: payoutMethod !== 'DIRECT_DEPOSIT' ? handleOrEmail : undefined,
      };

      const result = await financialService.requestPayout({
        amount: amountNum,
        payoutMethod,
        destinationDetails,
        idempotencyKey: `payout-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      });

      setPayoutSuccessMsg(
        `Payout request of $${result.amount.toFixed(2)} recorded successfully (${result.status}). Note: Real funds transfer is in preparation mode.`,
      );
      await loadEarnings();
      setTimeout(() => {
        setPayoutModalOpen(false);
        setPayoutSuccessMsg(null);
      }, 2500);
    } catch (err) {
      setPayoutError(err instanceof Error ? err.message : 'Failed to request payout');
    } finally {
      setIsSubmittingPayout(false);
    }
  };

  const available = typeof data?.availableToWithdraw === 'number' ? data.availableToWithdraw : 0;
  const pending = typeof data?.pendingInEscrow === 'number' ? data.pendingInEscrow : 0;
  const lifetime = typeof data?.lifetimeEarnings === 'number' ? data.lifetimeEarnings : 0;
  const recentTransactions = Array.isArray(data?.recentTransactions) ? data.recentTransactions : [];
  const recentPayouts = Array.isArray(data?.recentPayouts) ? data.recentPayouts : [];

  return (
    <div className="space-y-6 text-left">
      <PageHeader
        title="Earnings & Payouts"
        description="Monitor student earnings, inspect double-entry general ledger records, and withdraw funds."
        breadcrumbs={[
          { label: 'Workstation', to: '/dashboard/seeker' },
          { label: 'Earnings & Payouts', current: true },
        ]}
        action={
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="md"
              leftIcon={<RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />}
              onClick={loadEarnings}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<CreditCard className="h-4 w-4" />}
              onClick={() => {
                setPayoutError(null);
                setPayoutSuccessMsg(null);
                setPayoutModalOpen(true);
              }}
            >
              Request Payout
            </Button>
          </div>
        }
      />

      {/* Gateway Preparation Mode Banner */}
      <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start space-x-3 text-sm text-blue-800">
        <Info className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-blue-900">Payment Architecture in Preparation Mode</p>
          <p className="text-xs text-blue-700 leading-relaxed">
            CampusConnect records all transactions in an immutable, auditable double-entry general
            ledger. Direct banking transfers and card rails are operating in preparation mode;
            financial state transitions are verified in the database without moving live funds.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between text-sm text-red-800">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={loadEarnings}>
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
                Available to Withdraw
              </span>
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">
                ${available.toFixed(2)}
              </p>
              <span className="text-[11px] text-emerald-600 font-medium">
                Audited wallet balance
              </span>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Wallet className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs uppercase font-bold tracking-wider text-slate-500">
                Pending in Escrow
              </span>
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">
                ${pending.toFixed(2)}
              </p>
              <span className="text-[11px] text-brand-blue font-medium">
                Guaranteed balance reservations
              </span>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-brand-ice text-brand-blue flex items-center justify-center shrink-0">
              <Clock className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs uppercase font-bold tracking-wider text-slate-500">
                Lifetime Earnings
              </span>
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">
                ${lifetime.toFixed(2)}
              </p>
              <span className="text-[11px] text-slate-400 font-medium">
                Total earned across completed tasks
              </span>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <TrendingUp className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Itemized Ledger Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>General Ledger Transaction History</CardTitle>
              <CardDescription>
                Auditable double-entry record of task disbursements, reservations, and payouts.
              </CardDescription>
            </div>
            <Badge variant="default" size="sm">
              Double-Entry Audited
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0 sm:p-6">
          {loading ? (
            <div className="p-8 text-center text-slate-500 text-sm">
              Loading financial ledger records...
            </div>
          ) : recentTransactions.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={<FileText className="h-8 w-8 text-brand-blue" />}
                title="General Ledger Initialized"
                description="No ledger disbursements or payout requests recorded yet. As you complete assigned campus tasks and receive provider approvals, your itemized journal entries will display here."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Entry #</th>
                    <th className="py-3 px-4">Event Type</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentTransactions.map((tx) => {
                    const isCredit = tx.direction === LedgerDirection.CREDIT;
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/75 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-500">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-slate-600">
                          #{tx.entryNumber}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge variant={isCredit ? 'success' : 'neutral'} size="sm">
                            {tx.eventType}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-slate-800 font-medium">{tx.description}</td>
                        <td
                          className={`py-3 px-4 text-right font-bold whitespace-nowrap ${
                            isCredit ? 'text-emerald-600' : 'text-slate-800'
                          }`}
                        >
                          {isCredit ? '+' : '-'}${tx.amount.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Payouts Table */}
      {recentPayouts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Payout Requests</CardTitle>
            <CardDescription>
              Status of past withdrawals requested from your available wallet balance.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 sm:p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    <th className="py-3 px-4">Requested Date</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Destination</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentPayouts.map((po) => (
                    <tr key={po.id} className="hover:bg-slate-50/75 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-500">
                        {new Date(po.requestedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap font-medium text-slate-800">
                        {po.payoutMethod}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {po.destinationDetails.method === 'DIRECT_DEPOSIT'
                          ? `${po.destinationDetails.bankName || 'Bank'} (****${po.destinationDetails.accountLast4 || '****'})`
                          : po.destinationDetails.handleOrEmail || 'Account'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge
                          variant={
                            po.status === PayoutStatus.COMPLETED
                              ? 'success'
                              : po.status === PayoutStatus.PROCESSING
                                ? 'primary'
                                : po.status === PayoutStatus.FAILED
                                  ? 'danger'
                                  : 'warning'
                          }
                          size="sm"
                        >
                          {po.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                        ${po.amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payout Modal */}
      <Modal
        isOpen={payoutModalOpen}
        onClose={() => !isSubmittingPayout && setPayoutModalOpen(false)}
        title="Request Bank Payout"
        description="Withdraw available student earnings directly to your verified bank account or digital wallet."
      >
        <form onSubmit={handleRequestPayout} className="space-y-4 text-left">
          {payoutError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{payoutError}</span>
            </div>
          )}

          {payoutSuccessMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>{payoutSuccessMsg}</span>
            </div>
          )}

          <FormField
            label="Payout Amount ($ USD)"
            required
            helperText={`Minimum withdrawal is $10.00. Available: $${available.toFixed(2)}`}
          >
            <Input
              type="number"
              min="10"
              max={available > 10 ? available : 10}
              step="0.01"
              value={payoutAmount}
              onChange={(e) => setPayoutAmount(e.target.value)}
              disabled={isSubmittingPayout}
            />
          </FormField>

          <FormField label="Payout Method" required>
            <Select
              value={payoutMethod}
              onChange={(e) =>
                setPayoutMethod(e.target.value as 'DIRECT_DEPOSIT' | 'VENMO' | 'ZELLE')
              }
              disabled={isSubmittingPayout}
              options={[
                { value: 'DIRECT_DEPOSIT', label: 'Direct Deposit / ACH (1-2 Days)' },
                { value: 'VENMO', label: 'Venmo Student Account' },
                { value: 'ZELLE', label: 'Zelle' },
              ]}
            />
          </FormField>

          {payoutMethod === 'DIRECT_DEPOSIT' ? (
            <div className="space-y-3">
              <FormField label="Bank / Credit Union Name" required>
                <Input
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. Chase, Campus Credit Union"
                  disabled={isSubmittingPayout}
                />
              </FormField>
              <div className="grid grid-cols-2 gap-2">
                <FormField label="Routing Number (9 Digits)" required>
                  <Input
                    value={routingNumber}
                    onChange={(e) => setRoutingNumber(e.target.value)}
                    placeholder="123456789"
                    maxLength={9}
                    disabled={isSubmittingPayout}
                  />
                </FormField>
                <FormField label="Account Number" required>
                  <Input
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Account Number"
                    disabled={isSubmittingPayout}
                  />
                </FormField>
              </div>
            </div>
          ) : (
            <FormField
              label={payoutMethod === 'VENMO' ? 'Venmo Handle' : 'Zelle Email / Mobile'}
              required
            >
              <Input
                value={handleOrEmail}
                onChange={(e) => setHandleOrEmail(e.target.value)}
                placeholder={
                  payoutMethod === 'VENMO' ? '@student-handle' : 'student@university.edu'
                }
                disabled={isSubmittingPayout}
              />
            </FormField>
          )}

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start space-x-2">
            <Info className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
            <span>
              Simulated Transfer: CampusConnect verifies funds against your double-entry ledger
              balance. Direct banking disbursement is currently in preparation mode.
            </span>
          </div>

          <div className="pt-3 flex justify-end space-x-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setPayoutModalOpen(false)}
              disabled={isSubmittingPayout}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSubmittingPayout || available < 10}
            >
              {isSubmittingPayout ? 'Processing...' : 'Confirm Withdrawal'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
