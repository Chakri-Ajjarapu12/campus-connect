-- ==============================================================================
-- CAMPUSCONNECT MIGRATION: 20261104020000_add_persistent_currency
-- ==============================================================================
-- Adds explicit persistent ISO-4217 currency columns across financial models:
-- 1. ledger_accounts (currency VARCHAR(3) NOT NULL DEFAULT 'USD')
-- 2. journal_entries (currency VARCHAR(3) NOT NULL DEFAULT 'USD')
-- 3. ledger_entries (currency VARCHAR(3) NOT NULL DEFAULT 'USD')
-- 4. wallets (currency VARCHAR(3) NOT NULL DEFAULT 'USD')
-- 5. escrow_holdings (currency VARCHAR(3) NOT NULL DEFAULT 'USD')
-- 6. payouts (currency VARCHAR(3) NOT NULL DEFAULT 'USD')
-- Enforces ISO-4217 3-character format check constraints.
-- ==============================================================================

-- 1. Ledger Accounts
ALTER TABLE "ledger_accounts"
  ADD COLUMN "currency" VARCHAR(3) NOT NULL DEFAULT 'USD';

ALTER TABLE "ledger_accounts"
  ADD CONSTRAINT "check_ledger_account_currency_iso"
  CHECK (LENGTH("currency") = 3);

-- 2. Journal Entries
ALTER TABLE "journal_entries"
  ADD COLUMN "currency" VARCHAR(3) NOT NULL DEFAULT 'USD';

ALTER TABLE "journal_entries"
  ADD CONSTRAINT "check_journal_entry_currency_iso"
  CHECK (LENGTH("currency") = 3);

-- 3. Ledger Entries
ALTER TABLE "ledger_entries"
  ADD COLUMN "currency" VARCHAR(3) NOT NULL DEFAULT 'USD';

ALTER TABLE "ledger_entries"
  ADD CONSTRAINT "check_ledger_entry_currency_iso"
  CHECK (LENGTH("currency") = 3);

-- 4. Wallets
ALTER TABLE "wallets"
  ADD COLUMN "currency" VARCHAR(3) NOT NULL DEFAULT 'USD';

ALTER TABLE "wallets"
  ADD CONSTRAINT "check_wallet_currency_iso"
  CHECK (LENGTH("currency") = 3);

-- 5. Escrow Holdings
ALTER TABLE "escrow_holdings"
  ADD COLUMN "currency" VARCHAR(3) NOT NULL DEFAULT 'USD';

ALTER TABLE "escrow_holdings"
  ADD CONSTRAINT "check_escrow_holding_currency_iso"
  CHECK (LENGTH("currency") = 3);

-- 6. Payouts
ALTER TABLE "payouts"
  ADD COLUMN "currency" VARCHAR(3) NOT NULL DEFAULT 'USD';

ALTER TABLE "payouts"
  ADD CONSTRAINT "check_payout_currency_iso"
  CHECK (LENGTH("currency") = 3);
