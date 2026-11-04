import {
  SeekerEarningsOverviewDTO,
  ProviderEscrowOverviewDTO,
  TransactionHistoryItemDTO,
  EscrowHoldingDTO,
  PayoutDTO,
  RequestPayoutDTO,
} from '@campusconnect/shared';
import { requestApi } from './api';

export const financialService = {
  /**
   * Fetches work seeker earnings summary, wallet balances, and recent financial transactions.
   */
  async getSeekerEarnings(): Promise<SeekerEarningsOverviewDTO> {
    const res = await requestApi<SeekerEarningsOverviewDTO>('/finance/seeker/earnings');
    if (!res.data) throw new Error('No earnings data returned');
    return res.data;
  },

  /**
   * Fetches task provider escrow reservations, active contracts, and settled liabilities.
   */
  async getProviderEscrow(): Promise<ProviderEscrowOverviewDTO> {
    const res = await requestApi<ProviderEscrowOverviewDTO>('/finance/provider/escrow');
    if (!res.data) throw new Error('No escrow data returned');
    return res.data;
  },

  /**
   * Fetches user's immutable double-entry transaction ledger history.
   */
  async getUserTransactions(): Promise<TransactionHistoryItemDTO[]> {
    const res = await requestApi<TransactionHistoryItemDTO[]>('/finance/transactions');
    return res.data || [];
  },

  /**
   * Requests a payout / withdrawal from available wallet balance.
   */
  async requestPayout(data: RequestPayoutDTO): Promise<PayoutDTO> {
    const res = await requestApi<PayoutDTO>('/finance/payouts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!res.data) throw new Error('Failed to create payout request');
    return res.data;
  },

  /**
   * Lists user's payout history and status.
   */
  async listUserPayouts(): Promise<PayoutDTO[]> {
    const res = await requestApi<PayoutDTO[]>('/finance/payouts');
    return res.data || [];
  },

  /**
   * Reserves funds in escrow for a given task.
   */
  async reserveEscrow(taskId: string, amount: number): Promise<EscrowHoldingDTO> {
    const res = await requestApi<EscrowHoldingDTO>('/finance/escrow/reserve', {
      method: 'POST',
      body: JSON.stringify({ taskId, amount }),
    });
    if (!res.data) throw new Error('Failed to reserve escrow');
    return res.data;
  },

  /**
   * Releases escrow funds upon task completion approval.
   */
  async releaseEscrow(
    taskId: string,
    seekerId: string,
    grossAmount?: number,
  ): Promise<{ escrow: EscrowHoldingDTO; journalEntryId: string }> {
    const res = await requestApi<{ escrow: EscrowHoldingDTO; journalEntryId: string }>(
      '/finance/escrow/release',
      {
        method: 'POST',
        body: JSON.stringify({ taskId, seekerId, grossAmount }),
      },
    );
    if (!res.data) throw new Error('Failed to release escrow');
    return res.data;
  },
};
