-- ==============================================================================
-- CAMPUSCONNECT MIGRATION: 20261104010000_add_database_check_constraints
-- ==============================================================================
-- Adds authoritative database-level CHECK constraints specified in
-- CAMPUSCONNECT_MASTER_SPEC.md (v1.1.0-PROD) & Prompt 5:
-- 1. Review rating range [1..5]
-- 2. Wallet balances non-negative
-- 3. Task budget & parameters positive
-- 4. Application proposed rate positive
-- 5. Task assignment agreed amount positive
-- 6. Financial ledger entries, escrow & payout amounts positive
-- ==============================================================================

-- 1. Review Rating Constraint
ALTER TABLE "reviews"
  ADD CONSTRAINT "check_review_rating_range"
  CHECK ("rating" >= 1 AND "rating" <= 5);

-- 2. Wallet Balance Constraints
ALTER TABLE "wallets"
  ADD CONSTRAINT "check_wallet_available_balance_non_negative"
  CHECK ("available_balance" >= 0.00);

ALTER TABLE "wallets"
  ADD CONSTRAINT "check_wallet_pending_balance_non_negative"
  CHECK ("pending_balance" >= 0.00);

ALTER TABLE "wallets"
  ADD CONSTRAINT "check_wallet_lifetime_earnings_non_negative"
  CHECK ("lifetime_earnings" >= 0.00);

-- 3. Task Marketplace Constraints
ALTER TABLE "tasks"
  ADD CONSTRAINT "check_task_budget_positive"
  CHECK ("budget" > 0.00);

ALTER TABLE "tasks"
  ADD CONSTRAINT "check_task_max_revisions_non_negative"
  CHECK ("max_revisions" >= 0);

ALTER TABLE "tasks"
  ADD CONSTRAINT "check_task_max_applicants_positive"
  CHECK ("max_applicants" > 0);

-- 4. Application & Assignment Constraints
ALTER TABLE "applications"
  ADD CONSTRAINT "check_application_proposed_rate_positive"
  CHECK ("proposed_rate" IS NULL OR "proposed_rate" > 0.00);

ALTER TABLE "applications"
  ADD CONSTRAINT "check_application_estimated_days_positive"
  CHECK ("estimated_days" IS NULL OR "estimated_days" > 0);

ALTER TABLE "task_assignments"
  ADD CONSTRAINT "check_task_assignment_agreed_amount_positive"
  CHECK ("agreed_amount" > 0.00);

-- 5. Work Submission Constraints
ALTER TABLE "work_submissions"
  ADD CONSTRAINT "check_work_submission_revision_number_positive"
  CHECK ("revision_number" >= 1);

-- 6. Financial Ledger & Escrow Constraints
ALTER TABLE "ledger_entries"
  ADD CONSTRAINT "check_ledger_entry_amount_positive"
  CHECK ("amount" > 0.00);

ALTER TABLE "escrow_holdings"
  ADD CONSTRAINT "check_escrow_gross_amount_non_negative"
  CHECK ("gross_amount" >= 0.00);

ALTER TABLE "escrow_holdings"
  ADD CONSTRAINT "check_escrow_platform_fee_non_negative"
  CHECK ("platform_fee" >= 0.00);

ALTER TABLE "escrow_holdings"
  ADD CONSTRAINT "check_escrow_net_amount_non_negative"
  CHECK ("net_amount" >= 0.00);

ALTER TABLE "payouts"
  ADD CONSTRAINT "check_payout_amount_positive"
  CHECK ("amount" > 0.00);
