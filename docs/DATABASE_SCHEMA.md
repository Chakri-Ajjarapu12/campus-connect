# CampusConnect — Authoritative Database Architecture & PostgreSQL Schema Specification

> **Document Version:** 1.1.0  
> **Target Database Engine:** PostgreSQL 15+ (Production / Staging / Local Docker)  
> **ORM & Schema Layer:** Prisma ORM 6+  
> **Schema File:** [`apps/api/prisma/schema.prisma`](file:///c:/Users/chakri/OneDrive/Desktop/Campus%20Connect/apps/api/prisma/schema.prisma)  
> **Initial Migration:** [`apps/api/prisma/migrations/20261104000000_init_campusconnect_schema/migration.sql`](file:///c:/Users/chakri/OneDrive/Desktop/Campus%20Connect/apps/api/prisma/migrations/20261104000000_init_campusconnect_schema/migration.sql)  
> **Constraints Migration:** [`apps/api/prisma/migrations/20261104010000_add_database_check_constraints/migration.sql`](file:///c:/Users/chakri/OneDrive/Desktop/Campus%20Connect/apps/api/prisma/migrations/20261104010000_add_database_check_constraints/migration.sql)  
> **Related Architecture Reference:** `CAMPUSCONNECT_MASTER_SPEC.md` & `CAMPUSCONNECT_IMPLEMENTATION_ROADMAP.md`

---

## 1. Database Architecture Overview

CampusConnect's database architecture is built upon relational integrity, immutable financial auditability, and academic trust. It models a student marketplace connecting **Work Seekers** (students completing micro-tasks) with **Task Providers** (individuals, clubs, departments, and peers needing tasks executed) under the governance of **Platform Administrators**.

### Core Structural Principles

1. **Primary Keys:** Standardized UUIDv4 (`gen_random_uuid()` / `@default(uuid())`) across all primary business entities to prevent ID enumeration attacks and support distributed routing, except system taxonomy entities (`Role`, `JournalEntry.entry_number`) which use sequential integer sequences.
2. **Monetary Precision:** All currency, budget, escrow, payout, and balance values use fixed-point `DECIMAL(10,2)` (PostgreSQL `NUMERIC(10,2)`). Floating-point representations (`FLOAT`, `DOUBLE`) are strictly prohibited in the database and application layers to prevent rounding errors.
3. **Timestamp Standards:** All timestamps are stored with timezone offsets using UTC `TIMESTAMPTZ(6)` (`CURRENT_TIMESTAMP`).
4. **Soft Deletion & Archival:** Destructive hard deletes are strictly forbidden on business records. Primary entities (`users`, `tasks`, `reviews`) include `deleted_at TIMESTAMPTZ NULL`. Financial records (`journal_entries`, `ledger_entries`, `escrow_holdings`, `payouts`) are completely immutable.
5. **Referential Integrity & Cascades:**
   - Financial, assignment, dispute, and ownership foreign keys enforce `ON DELETE RESTRICT` to guarantee that historical records cannot be silently orphaned.
   - User account references in operational records use `ON DELETE SET NULL` or `RESTRICT` depending on audit requirements.
   - Purely dependent child records (`user_roles`, `user_skills`, `task_attachments`, `submission_attachments`, `refresh_tokens`, `messages`, `notifications`) use `ON DELETE CASCADE`.

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o{ UserRole : has
    Role ||--o{ UserRole : assigned_to
    User ||--o| UserProfile : profile
    User ||--o{ UserSkill : possesses
    Skill ||--o{ UserSkill : tagged_in
    User ||--o{ RefreshToken : authenticates
    User ||--o| Wallet : balance_cache

    User ||--o{ Task : posts_as_provider
    TaskCategory ||--o{ Task : categorizes
    Task ||--o{ TaskSkill : requires
    Skill ||--o{ TaskSkill : matched_in
    Task ||--o{ TaskAttachment : includes
    Task ||--o{ Application : receives
    User ||--o{ Application : applies_as_seeker

    Task ||--o| TaskAssignment : assigns
    Application ||--o| TaskAssignment : establishes
    User ||--o{ TaskAssignment : assigned_seeker

    TaskAssignment ||--o{ WorkSubmission : submits
    WorkSubmission ||--o{ SubmissionAttachment : attaches

    Task ||--o| EscrowHolding : reserves_funds
    User ||--o{ EscrowHolding : funds_as_provider
    User ||--o{ EscrowHolding : earns_as_seeker

    User ||--o{ Payout : requests_withdrawal
    User ||--o{ Review : writes_or_receives
    Task ||--o{ Review : evaluates

    User ||--o{ Notification : receives
    Task ||--o{ Dispute : contested_in
    User ||--o{ Dispute : initiates
    User ||--o{ Report : flags

    LedgerAccount ||--o{ LedgerEntry : balances
    JournalEntry ||--o{ LedgerEntry : records_transaction
```

---

## 3. Schema Models Inventory (30 Authoritative Models)

The Prisma schema defines 30 authoritative models categorized across domain boundaries:

| #   | Model Name             | Table Name               | Domain Group        | Description                                                   |
| --- | ---------------------- | ------------------------ | ------------------- | ------------------------------------------------------------- |
| 1   | `User`                 | `users`                  | Identity & Access   | Core user identity, credentials, status, verification flags   |
| 2   | `Role`                 | `roles`                  | Identity & Access   | Platform RBAC roles (`WORK_SEEKER`, `TASK_PROVIDER`, `ADMIN`) |
| 3   | `UserRole`             | `user_roles`             | Identity & Access   | Multi-role assignment junction table                          |
| 4   | `UserProfile`          | `user_profiles`          | Identity & Access   | Extended student/provider profile, avatar, bio, department    |
| 5   | `UniversityDomain`     | `university_domains`     | Identity & Access   | Verified academic institutional email domains                 |
| 6   | `Skill`                | `skills`                 | Taxonomy            | Standardized skill taxonomy                                   |
| 7   | `UserSkill`            | `user_skills`            | Taxonomy            | Seeker skill endorsements & mappings                          |
| 8   | `TaskCategory`         | `task_categories`        | Task Marketplace    | Standardized marketplace category classifications             |
| 9   | `Task`                 | `tasks`                  | Task Marketplace    | Core marketplace task listings & parameters                   |
| 10  | `TaskSkill`            | `task_skills`            | Task Marketplace    | Required skill tags on tasks                                  |
| 11  | `TaskAttachment`       | `task_attachments`       | Task Marketplace    | Briefs, specifications, and reference files                   |
| 12  | `Application`          | `applications`           | Deliverables        | Seeker applications, proposed rates, and cover notes          |
| 13  | `TaskAssignment`       | `task_assignments`       | Deliverables        | Formal contract awarding task to worker                       |
| 14  | `WorkSubmission`       | `work_submissions`       | Deliverables        | Completed work deliverables & revision tracking               |
| 15  | `SubmissionAttachment` | `submission_attachments` | Deliverables        | Proof-of-work attachments & links                             |
| 16  | `LedgerAccount`        | `ledger_accounts`        | Financial Ledger    | Double-entry chart-of-accounts master record                  |
| 17  | `JournalEntry`         | `journal_entries`        | Financial Ledger    | Balanced double-entry financial transaction groups            |
| 18  | `LedgerEntry`          | `ledger_entries`         | Financial Ledger    | Individual debit/credit lines                                 |
| 19  | `Wallet`               | `wallets`                | Financial Ledger    | User balance cache (available, pending, lifetime)             |
| 20  | `EscrowHolding`        | `escrow_holdings`        | Financial Ledger    | Reserved task funds held in trust                             |
| 21  | `Payout`               | `payouts`                | Financial Ledger    | Cashout disbursement requests & bank transfer records         |
| 22  | `PaymentWebhookEvent`  | `payment_webhook_events` | Financial Ledger    | External payment provider webhook audit trail                 |
| 23  | `RefreshToken`         | `refresh_tokens`         | Security & Sessions | Cryptographically hashed refresh tokens                       |
| 24  | `Review`               | `reviews`                | Reputation & Trust  | Bidirectional reviews and 1–5 star ratings                    |
| 25  | `Conversation`         | `conversations`          | Messaging           | Direct communication channels between parties                 |
| 26  | `Message`              | `messages`               | Messaging           | Direct messages, timestamps, and read indicators              |
| 27  | `Notification`         | `notifications`          | Engagement          | In-app user notifications                                     |
| 28  | `Report`               | `reports`                | Trust & Safety      | User/task content violation flags                             |
| 29  | `Dispute`              | `disputes`               | Trust & Safety      | Formal task dispute mediation records                         |
| 30  | `SystemSetting`        | `system_settings`        | System Admin        | Dynamic global system configuration key-values                |

---

## 4. Database Check Constraints (Migration `20261104010000`)

Authoritative database-level CHECK constraints enforced in PostgreSQL:

1. **Review Rating Range:** `rating >= 1 AND rating <= 5` on table `reviews`.
2. **Wallet Balances Non-Negative:** `available_balance >= 0.00`, `pending_balance >= 0.00`, and `lifetime_earnings >= 0.00` on table `wallets`.
3. **Task Budget & Parameters:** `budget > 0.00`, `max_revisions >= 0`, and `max_applicants > 0` on table `tasks`.
4. **Application & Assignment Amounts:** `proposed_rate > 0.00`, `estimated_days > 0` on table `applications`; `agreed_amount > 0.00` on table `task_assignments`.
5. **Work Submissions:** `revision_number >= 1` on table `work_submissions`.
6. **Financial Ledger & Escrow:** `amount > 0.00` on table `ledger_entries`; `gross_amount >= 0.00`, `platform_fee >= 0.00`, `net_amount >= 0.00` on table `escrow_holdings`; `amount > 0.00` on table `payouts`.

---

## 5. Database Seeding & Development Environment (Prompt 5)

CampusConnect organizes seeding into two distinct tiers executed via [`apps/api/prisma/seed.ts`](file:///c:/Users/chakri/OneDrive/Desktop/Campus%20Connect/apps/api/prisma/seed.ts):

### Tier 1: Baseline Taxonomy (Safe for All Environments)

- **Roles:** `WORK_SEEKER`, `TASK_PROVIDER`, `ADMIN`.
- **Chart of Accounts:** 5 core accounts (`ASSET_CASH_HOLDING`, `LIABILITY_PROVIDER_RESERVED`, `LIABILITY_SEEKER_AVAILABLE`, `LIABILITY_PAYOUT_CLEARING`, `REVENUE_PLATFORM_FEES`).
- **Categories:** 24 curated categories in `apps/api/prisma/data/categories.json`.
- **Standardized Skills:** 49 unique skills across Technical, Design, Communication, and Business/Operations in `apps/api/prisma/data/skills.json`.
- **Institutional Domains:** 18 normalized academic email domains in `apps/api/prisma/data/domains.json` (e.g. `stanford.edu`, `berkeley.edu`, `ox.ac.uk`).

### Tier 2: Development Fixtures (Development & Testing ONLY)

- **9 Fictional Personas:** 1 Admin, 3 Providers, 5 Seekers.
- **10 Realistic Lifecycle Tasks:** Covering every state machine stage from `DRAFT` to `COMPLETED` and `CANCELLED`.
- **Production Safety:** Strictly refuses to insert development fixtures if `NODE_ENV === 'production'`. Uses deterministic salted scrypt password hashing (`hashDevPassword`).

---

## 6. Complete Database Integration Status (Prompt 7 Verification)

### Connection Status

- **PostgreSQL Service:** Local PostgreSQL service (`postgresql-x64-18`) is active and listening on port `5432` (verified via TCP socket check in [`scripts/check-postgres.ts`](file:///c:/Users/chakri/OneDrive/Desktop/Campus%20Connect/scripts/check-postgres.ts) and [`apps/api/tests/databaseIntegration.test.ts`](file:///c:/Users/chakri/OneDrive/Desktop/Campus%20Connect/apps/api/tests/databaseIntegration.test.ts)).
- **Authentication Status:** Awaiting database credentials for user `campusconnect` or creation of the target database `campusconnect_db`. The configured credentials in `apps/api/.env` (`campusconnect:campusconnect_secret`) return `Authentication failed against database server`.
- **Readiness Probe:** Express readiness endpoint [`GET /ready`](file:///c:/Users/chakri/OneDrive/Desktop/Campus%20Connect/apps/api/src/routes/v1/health.routes.ts) catches this condition gracefully, returning `503 Service Unavailable` with `DEPENDENCY_UNAVAILABLE` without exposing database connection strings, passwords, or stack traces.
- **Offline Schema Validation:** Prisma schema validated cleanly via `npx prisma validate`.
- **Prisma Client:** Initialized and tested with all 30 models and delegate interfaces verified.

### Migration Status

- **Migration 1:** `20261104000000_init_campusconnect_schema` (30 models, all enums, indexes, foreign key relationships) — defined and ready to apply.
- **Migration 2:** `20261104010000_add_database_check_constraints` (6 categories of SQL CHECK constraints) — defined and ready to apply.
- **Application Status:** Pending database authentication provisioning. No unverified claims of migration execution have been made.

### Seed Status

- **Seed Script:** Tested and verified via [`apps/api/tests/seed.test.ts`](file:///c:/Users/chakri/OneDrive/Desktop/Campus%20Connect/apps/api/tests/seed.test.ts).
- **Taxonomy Files:** 24 categories, 49 skills, 18 domains verified with zero duplicates.
- **Execution:** Ready to run idempotently via `npm run prisma:seed` as soon as database credentials are verified.
