import React, { useState } from 'react';
import { Wallet, Clock, TrendingUp, CreditCard, FileText, AlertCircle } from 'lucide-react';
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

export const SeekerEarningsPage: React.FC = () => {
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('50.00');
  const [payoutMethod, setPayoutMethod] = useState('DIRECT_DEPOSIT');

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
          <Button
            variant="primary"
            size="md"
            leftIcon={<CreditCard className="h-4 w-4" />}
            onClick={() => setPayoutModalOpen(true)}
          >
            Request Payout
          </Button>
        }
      />

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs uppercase font-bold tracking-wider text-slate-500">
                Available to Withdraw
              </span>
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">$0.00</p>
              <span className="text-[11px] text-emerald-600 font-medium">
                Ready for immediate transfer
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
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">$0.00</p>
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
              <p className="text-2xl sm:text-3xl font-extrabold text-brand-navy">$0.00</p>
              <span className="text-[11px] text-slate-400 font-medium">
                Total earned across campus tasks
              </span>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <TrendingUp className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Itemized Ledger Table / Empty State */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>General Ledger Transaction History</CardTitle>
              <CardDescription>
                Auditable double-entry record of task disbursements, reservations, and bank payouts.
              </CardDescription>
            </div>
            <Badge variant="default" size="sm">
              Double-Entry Audited
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-8">
          <EmptyState
            icon={<FileText className="h-8 w-8 text-brand-blue" />}
            title="General Ledger Initialized"
            description="No ledger disbursements or payout requests recorded yet. As you complete assigned campus tasks and receive provider approvals, your itemized journal entries will display here."
          />
        </CardContent>
      </Card>

      {/* Payout Modal */}
      <Modal
        isOpen={payoutModalOpen}
        onClose={() => setPayoutModalOpen(false)}
        title="Request Bank Payout"
        description="Withdraw available student earnings directly to your verified bank account or digital wallet."
      >
        <div className="space-y-4 text-left">
          <FormField
            label="Payout Amount ($ USD)"
            required
            helperText="Minimum withdrawal amount is $10.00."
          >
            <Input
              type="number"
              min="10"
              step="0.01"
              value={payoutAmount}
              onChange={(e) => setPayoutAmount(e.target.value)}
            />
          </FormField>

          <FormField label="Payout Method" required>
            <Select
              value={payoutMethod}
              onChange={(e) => setPayoutMethod(e.target.value)}
              options={[
                { value: 'DIRECT_DEPOSIT', label: 'Direct Deposit / ACH Transfer (1-2 Days)' },
                { value: 'VENMO', label: 'Venmo Student Account (Instant)' },
                { value: 'ZELLE', label: 'Zelle (Instant)' },
              ]}
            />
          </FormField>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start space-x-2">
            <AlertCircle className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
            <span>
              Available balance is currently $0.00. Complete assigned tasks in the marketplace to
              accumulate withdrawable student earnings.
            </span>
          </div>

          <div className="pt-3 flex justify-end space-x-2">
            <Button variant="ghost" size="sm" onClick={() => setPayoutModalOpen(false)}>
              Close
            </Button>
            <Button variant="primary" size="sm" disabled>
              Confirm Withdrawal
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
