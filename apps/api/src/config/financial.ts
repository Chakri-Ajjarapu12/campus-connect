import { AccountType } from '@campusconnect/shared';

export const FINANCIAL_CONFIG = {
  DEFAULT_CURRENCY: 'USD',
  PLATFORM_FEE_RATE: 0.1, // 10%
  MINIMUM_PAYOUT_AMOUNT: 10.0,
  SYSTEM_ACCOUNTS: {
    PLATFORM_CASH: {
      code: '1010-PLATFORM-CASH',
      name: 'Platform Operating Cash Account',
      type: AccountType.ASSET,
    },
    ESCROW_CUSTODY: {
      code: '1020-ESCROW-CUSTODY',
      name: 'Encumbered Escrow Balance Reservations Custody',
      type: AccountType.ASSET,
    },
    SEEKER_PAYABLE: {
      code: '2010-SEEKER-PAYABLE',
      name: 'Work Seeker Payables',
      type: AccountType.LIABILITY,
    },
    PROVIDER_ESCROW_PAYABLE: {
      code: '2020-PROVIDER-ESCROW-PAYABLE',
      name: 'Task Provider Balance Reservation Liability',
      type: AccountType.LIABILITY,
    },
    PAYOUT_CLEARING: {
      code: '2030-PAYOUT-CLEARING',
      name: 'Disbursement & Payout In-Transit Clearing',
      type: AccountType.LIABILITY,
    },
    PLATFORM_FEE_REVENUE: {
      code: '4010-PLATFORM-FEE-REVENUE',
      name: 'Marketplace Service Fee Revenue',
      type: AccountType.REVENUE,
    },
  },
};
