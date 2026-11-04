# CampusConnect — Financial Architecture & Payment Integration Decision Register

This document records the architectural and business decisions governing CampusConnect's financial engine, double-entry general ledger, escrow holding mechanisms, and payment gateway preparation.

---

## Decision Summary Matrix

| #     | Decision Topic                 | Status in Codebase                               | Recommended Policy                | Next Action Required               |
| ----- | ------------------------------ | ------------------------------------------------ | --------------------------------- | ---------------------------------- |
| **1** | Platform Fee Treatment         | 10% gross deduction                              | Provider-pays or Split Fee option | Owner business sign-off            |
| **2** | Task Completion State Flow     | `UNDER_REVIEW` → `PAYMENT_PENDING` → `COMPLETED` | Two-phase settlement              | Retain existing flow               |
| **3** | Payout Frequency & Thresholds  | On-demand with $10.00 minimum                    | On-demand + Weekly batch ACH      | Banking provider selection         |
| **4** | Payment Rails & Providers      | Mock Provider / Stripe Connect ready             | Stripe Connect Custom/Express     | Gateway merchant onboarding        |
| **5** | Escrow Auto-Release Timeout    | Configurable (7 days default)                    | 7-day provider review window      | Cron automation trigger            |
| **6** | Dispute Arbitration Settlement | Balanced split journal support                   | Arbitrator percentage split       | Dispute policy publication         |
| **7** | Multi-Currency Strategy        | USD default with explicit currency codes         | Single-currency phase 1 (USD)     | Revisit for international campuses |
| **8** | Tax Reporting & 1099-K         | Ledger aggregate tracking                        | $600 annual threshold alerts      | Legal & tax compliance review      |

---

## Detailed Decision Analysis

### 1. Platform Fee Treatment

- **Context:** The platform generates revenue by taking a service fee on completed student tasks.
- **Current Implementation:** Configured at 10% (`FINANCIAL_CONFIG.PLATFORM_FEE_RATE = 0.10`). When a provider approves a \$100 task:
  - Gross Escrow Liability: \$100.00 (`2020-PROVIDER-ESCROW-PAYABLE`)
  - Net Student Worker Earnings: \$90.00 (`USER-{seekerId}-WALLET`)
  - Platform Revenue: \$10.00 (`4010-PLATFORM-FEE-REVENUE`)
- **Alternatives Considered:**
  1. _Worker Deducted (Current):_ Provider pays posted price; student receives 90%. Simple for providers to budget.
  2. _Provider Surcharge:_ Provider pays \$110; student receives \$100; platform takes \$10.
  3. _Split Fee:_ Provider pays 5% surcharge; worker pays 5% commission.
- **Recommendation:** Maintain 10% deduction from gross budget for MVP; allow zero-fee promotional coupons for student clubs in future prompts.

### 2. Task Completion State Machine

- **Context:** When a task provider clicks "Approve Work", the application must coordinate work acceptance, escrow release, and task completion.
- **Current Implementation:**
  - `SUBMITTED` → Provider approves → Task moves to `PAYMENT_PENDING`.
  - Financial engine releases escrow, creates balanced journal entries, credits worker wallet, and transitions task to `COMPLETED`.
- **Recommendation:** Retain the two-phase transition (`PAYMENT_PENDING` → `COMPLETED`). This guarantees that tasks never display as completed if a database error or locking failure interrupts escrow settlement.

### 3. Payout Disbursement Frequency & Thresholds

- **Context:** Student workers need predictable access to their earned income, while the platform must minimize per-transfer processing fees.
- **Current Implementation:** Minimum payout threshold is enforced at \$10.00 (`FINANCIAL_CONFIG.MINIMUM_PAYOUT_AMOUNT = 10.00`). Negative wallet balances are strictly rejected.
- **Recommendation:**
  - Maintain \$10.00 minimum threshold for on-demand ACH / digital wallet withdrawals.
  - Introduce an optional automated weekly Friday sweep for balances over \$25.00 once live banking is activated.

### 4. Supported Payment Rails & Provider Architecture

- **Context:** Students and campus departments have diverse banking preferences (ACH, debit cards, Venmo, Zelle).
- **Current Implementation:** Abstracted via `IPaymentProvider` and `IPayoutProvider` with a fully featured `MockPaymentProvider`. Real money transactions are disabled in preparation mode.
- **Recommendation:**
  - Select **Stripe Connect Express** for student worker payouts (handles identity verification, 1099 tax collection, and direct ACH/debit disbursements).
  - Stripe Checkout / Elements for task provider card and ACH funding.

### 5. Escrow Auto-Release Timeout

- **Context:** Providers sometimes abandon tasks after student workers submit deliverables without formally approving or requesting revisions.
- **Current Implementation:** Submissions track `submittedAt` timestamp.
- **Recommendation:** Enforce a 7-day auto-approval timer. If a provider does not request revisions or initiate a dispute within 7 calendar days of submission, an automated job will release escrow funds to the student worker.

### 6. Dispute Arbitration Escrow Splits

- **Context:** If a dispute arises regarding deliverable quality, an administrator may arbitrate the outcome.
- **Current Implementation:** The double-entry general ledger supports arbitrary percentage splits between `USER-{seekerId}-WALLET` and refund credits back to the provider, with proportional platform fee adjustments.
- **Recommendation:** Allow campus dispute moderators to issue: (a) 100% worker release, (b) 100% provider refund, or (c) custom split (e.g., 50% worker, 50% provider).

### 7. Multi-Currency Support

- **Context:** CampusConnect may expand to international partner institutions.
- **Current Implementation:** Every financial model (`Wallet`, `LedgerAccount`, `JournalEntry`, `LedgerEntry`, `EscrowHolding`, `Payout`) includes an explicit ISO-4217 `currency` column (default `'USD'`).
- **Recommendation:** Restrict operational transactions to `USD` during national rollout to eliminate FX exposure and regulatory cross-border complexity.

### 8. Tax Reporting & Form 1099-K Compliance

- **Context:** Platforms facilitating payments exceeding statutory limits must report earnings to the IRS and state authorities.
- **Current Implementation:** All worker earnings are tracked immutably in general ledger accounts (`USER-{seekerId}-WALLET`). The database enables instant aggregation of gross annual earnings per student tax ID / SSN.
- **Recommendation:** When student lifetime earnings cross \$600.00 in a calendar year, require W-9 tax onboarding before releasing further payouts.
