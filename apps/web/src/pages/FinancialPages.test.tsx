import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SeekerEarningsPage } from './SeekerEarningsPage';
import { ProviderEscrowPage } from './ProviderEscrowPage';
import { financialService } from '../services/financialService';
import {
  SeekerEarningsOverviewDTO,
  ProviderEscrowOverviewDTO,
  EscrowStatus,
  PayoutStatus,
  JournalEventType,
} from '@campusconnect/shared';

const mockSeekerOverview: SeekerEarningsOverviewDTO = {
  wallet: {
    id: 'wallet-1',
    userId: 'seeker-1',
    availableBalance: 135.0,
    pendingBalance: 50.0,
    lifetimeEarnings: 250.0,
    currency: 'USD',
    updatedAt: new Date().toISOString(),
  },
  availableToWithdraw: 135.0,
  pendingInEscrow: 50.0,
  lifetimeEarnings: 250.0,
  currency: 'USD',
  recentTransactions: [
    {
      id: 'tx-1',
      journalEntryId: 'je-1',
      entryNumber: '1001',
      eventType: JournalEventType.PAYMENT_RELEASE,
      description: 'Completed Python Research Task',
      direction: 'CREDIT',
      amount: 135.0,
      currency: 'USD',
      relatedTaskId: 'task-1',
      createdAt: '2026-11-04T10:00:00.000Z',
    },
  ],
  recentPayouts: [
    {
      id: 'po-1',
      userId: 'seeker-1',
      amount: 50.0,
      currency: 'USD',
      payoutMethod: 'DIRECT_DEPOSIT',
      destinationDetails: {
        method: 'DIRECT_DEPOSIT',
        bankName: 'Campus Credit Union',
        accountLast4: '1234',
      },
      status: PayoutStatus.PROCESSING,
      idempotencyKey: 'idemp-1',
      requestedAt: '2026-11-04T08:00:00.000Z',
    },
  ],
  gatewayIntegrationStatus: 'PREPARATION_MODE',
};

const mockProviderOverview: ProviderEscrowOverviewDTO = {
  totalReservedFunds: 200.0,
  activeContractsCount: 2,
  settledLiabilities: 450.0,
  currency: 'USD',
  holdings: [
    {
      id: 'esc-1',
      taskId: 'task-101',
      taskTitle: 'Web Development Project',
      providerId: 'prov-1',
      seekerId: 'seeker-1',
      seekerName: 'Alex Rivera',
      grossAmount: 200.0,
      platformFee: 20.0,
      netAmount: 180.0,
      status: EscrowStatus.RESERVED,
      currency: 'USD',
      reservedAt: '2026-11-04T09:00:00.000Z',
    },
  ],
  gatewayIntegrationStatus: 'PREPARATION_MODE',
};

describe('Financial Architecture & Screens Suite (Prompt 10)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('SeekerEarningsPage', () => {
    it('renders earnings metrics, preparation mode banner, and ledger history', async () => {
      vi.spyOn(financialService, 'getSeekerEarnings').mockResolvedValue(mockSeekerOverview);

      render(
        <MemoryRouter>
          <SeekerEarningsPage />
        </MemoryRouter>,
      );

      // Loading state initially
      expect(screen.getByRole('heading', { name: /Earnings & Payouts/i })).toBeInTheDocument();

      // Wait for data load
      await waitFor(() => {
        expect(screen.getByText('$135.00')).toBeInTheDocument();
        expect(screen.getAllByText('$50.00').length).toBeGreaterThanOrEqual(1);
        expect(screen.getByText('$250.00')).toBeInTheDocument();
      });

      // Preparation mode notice banner
      expect(screen.getByText(/Payment Architecture in Preparation Mode/i)).toBeInTheDocument();

      // Ledger table entry
      expect(screen.getByText('Completed Python Research Task')).toBeInTheDocument();
      expect(screen.getByText('+$135.00')).toBeInTheDocument();
      expect(screen.getByText('#1001')).toBeInTheDocument();

      // Past payouts section
      expect(screen.getByText(/Payout Requests/i)).toBeInTheDocument();
      expect(screen.getByText('DIRECT_DEPOSIT')).toBeInTheDocument();
    });

    it('opens payout modal and submits withdrawal request', async () => {
      vi.spyOn(financialService, 'getSeekerEarnings').mockResolvedValue(mockSeekerOverview);
      const requestPayoutSpy = vi.spyOn(financialService, 'requestPayout').mockResolvedValue({
        id: 'po-new-1',
        userId: 'seeker-1',
        amount: 25.0,
        currency: 'USD',
        payoutMethod: 'DIRECT_DEPOSIT',
        destinationDetails: {
          method: 'DIRECT_DEPOSIT',
          bankName: 'Campus Credit Union',
          accountLast4: '5678',
        },
        status: PayoutStatus.PROCESSING,
        idempotencyKey: 'idemp-new',
        requestedAt: new Date().toISOString(),
      });

      render(
        <MemoryRouter>
          <SeekerEarningsPage />
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByText('$135.00')).toBeInTheDocument();
      });

      // Click Request Payout button in page header
      const requestButtons = screen.getAllByRole('button', { name: /Request Payout/i });
      expect(requestButtons.length).toBeGreaterThan(0);
      fireEvent.click(requestButtons[0]!);

      // Verify modal opened
      expect(screen.getByText(/Request Bank Payout/i)).toBeInTheDocument();
      expect(screen.getByText(/Simulated Transfer/i)).toBeInTheDocument();

      // Submit withdrawal
      const confirmButton = screen.getByRole('button', { name: /Confirm Withdrawal/i });
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(requestPayoutSpy).toHaveBeenCalled();
      });
    });

    it('renders empty state when no transactions exist', async () => {
      vi.spyOn(financialService, 'getSeekerEarnings').mockResolvedValue({
        ...mockSeekerOverview,
        availableToWithdraw: 0,
        pendingInEscrow: 0,
        lifetimeEarnings: 0,
        recentTransactions: [],
        recentPayouts: [],
      });

      render(
        <MemoryRouter>
          <SeekerEarningsPage />
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByText(/General Ledger Initialized/i)).toBeInTheDocument();
        expect(screen.getByText(/No ledger disbursements/i)).toBeInTheDocument();
      });
    });
  });

  describe('ProviderEscrowPage', () => {
    it('renders escrow metrics, preparation banner, and holdings table', async () => {
      vi.spyOn(financialService, 'getProviderEscrow').mockResolvedValue(mockProviderOverview);

      render(
        <MemoryRouter>
          <ProviderEscrowPage />
        </MemoryRouter>,
      );

      expect(
        screen.getByRole('heading', { name: /Escrow & Balance Reservations/i }),
      ).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.getAllByText('$200.00').length).toBeGreaterThanOrEqual(1);
        expect(screen.getByText('Active Contracts')).toBeInTheDocument();
        expect(screen.getByText('$450.00')).toBeInTheDocument();
      });

      // Preparation banner
      expect(screen.getByText(/Payment Architecture in Preparation Mode/i)).toBeInTheDocument();

      // Holdings table row
      expect(screen.getByText('Web Development Project')).toBeInTheDocument();
      expect(screen.getByText('Alex Rivera')).toBeInTheDocument();
      expect(screen.getByText('$20.00')).toBeInTheDocument(); // 10% platform fee
      expect(screen.getByText('$180.00')).toBeInTheDocument(); // Net
      expect(screen.getByText('RESERVED')).toBeInTheDocument();
    });

    it('renders empty state when provider has no escrow holdings', async () => {
      vi.spyOn(financialService, 'getProviderEscrow').mockResolvedValue({
        totalReservedFunds: 0,
        activeContractsCount: 0,
        settledLiabilities: 0,
        currency: 'USD',
        holdings: [],
        gatewayIntegrationStatus: 'PREPARATION_MODE',
      });

      render(
        <MemoryRouter>
          <ProviderEscrowPage />
        </MemoryRouter>,
      );

      await waitFor(() => {
        expect(screen.getByText(/Escrow Ledger Synchronized/i)).toBeInTheDocument();
        expect(
          screen.getByText(/You do not have any active balance reservations/i),
        ).toBeInTheDocument();
      });
    });
  });
});
