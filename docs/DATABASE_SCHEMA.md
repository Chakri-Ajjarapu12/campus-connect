# CampusConnect — Authoritative Database Architecture & PostgreSQL Schema Specification

> **Document Version:** 1.0.0  
> **Target Database Engine:** PostgreSQL 15+ (Production / Staging / Local Docker)  
> **ORM & Schema Layer:** Prisma ORM 6+  
> **Schema File:** [`apps/api/prisma/schema.prisma`](file:///c:/Users/chakri/OneDrive/Desktop/Campus%20Connect/apps/api/prisma/schema.prisma)  
> **Initial Migration:** [`apps/api/prisma/migrations/20261104000000_init_campusconnect_schema/migration.sql`](file:///c:/Users/chakri/OneDrive/Desktop/Campus%20Connect/apps/api/prisma/migrations/20261104000000_init_campusconnect_schema/migration.sql)  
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

    Task ||--o{ JournalEntry : relates_to
    JournalEntry ||--o{ LedgerEntry : debits_credits
    LedgerAccount ||--o{ LedgerEntry : recorded_in
    User ||--o{ LedgerAccount : owns_subaccount

    Task ||--o{ Review : rated_for
    User ||--o{ Review : authors_review
    User ||--o{ Review : receives_review

    Task ||--o| Dispute : contested_in
    User ||--o{ Dispute : files_claim
    User ||--o{ Dispute : defends_claim
    User ||--o{ Dispute : arbitrated_by

    Task ||--o{ Conversation : discusses
    User ||--o{ Conversation : participant_one
    User ||--o{ Conversation : participant_two
    Conversation ||--o{ Message : contains
    User ||--o{ Message : sends

    User ||--o{ Notification : receives
    User ||--o{ Report : files_report
    User ||--o{ Report : reported_user
    User ||--o{ AdminAction : audits_admin
```

---

## 3. Complete 30 Authoritative Prisma Models Inventory

| #      | Model Name             | SQL Table Name           | Core Purpose                                                | Primary Key           | Critical Foreign Keys & Constraints                                               |
| :----- | :--------------------- | :----------------------- | :---------------------------------------------------------- | :-------------------- | :-------------------------------------------------------------------------------- |
| **01** | `User`                 | `users`                  | Primary user identity, auth credentials, verification state | `id` (UUID)           | `email` (UNIQUE), Soft delete (`deleted_at`)                                      |
| **02** | `Role`                 | `roles`                  | System roles (`WORK_SEEKER`, `TASK_PROVIDER`, `ADMIN`)      | `id` (INT)            | `name` (UNIQUE)                                                                   |
| **03** | `UserRole`             | `user_roles`             | Many-to-many user role assignments                          | `(user_id, role_id)`  | FK `User.id` (Cascade), FK `Role.id` (Cascade)                                    |
| **04** | `UserProfile`          | `user_profiles`          | Student verification info, bio, avatar, university          | `id` (UUID)           | FK `User.id` (UNIQUE, Cascade)                                                    |
| **05** | `UniversityDomain`     | `university_domains`     | Academic domain allowlist (`stanford.edu`, etc.)            | `id` (UUID)           | `domain` (UNIQUE)                                                                 |
| **06** | `Skill`                | `skills`                 | Standardized marketplace taxonomy of student skills         | `id` (UUID)           | `name` (UNIQUE)                                                                   |
| **07** | `UserSkill`            | `user_skills`            | Work Seeker skill endorsements & experience                 | `(user_id, skill_id)` | FK `User.id` (Cascade), FK `Skill.id` (Cascade)                                   |
| **08** | `TaskCategory`         | `task_categories`        | Task classification categories (Tutoring, Coding, etc.)     | `id` (UUID)           | `name` (UNIQUE), `slug` (UNIQUE)                                                  |
| **09** | `Task`                 | `tasks`                  | Marketplace listing, budget, deadline, lifecycle state      | `id` (UUID)           | FK `provider_id` (Restrict), FK `category_id` (Restrict), `slug` (UNIQUE)         |
| **10** | `TaskSkill`            | `task_skills`            | Required skills tagged on task listings                     | `(task_id, skill_id)` | FK `Task.id` (Cascade), FK `Skill.id` (Cascade)                                   |
| **11** | `TaskAttachment`       | `task_attachments`       | Briefing documents & asset attachments                      | `id` (UUID)           | FK `Task.id` (Cascade)                                                            |
| **12** | `Application`          | `applications`           | Student proposal pitch, rate, and delivery estimate         | `id` (UUID)           | `(task_id, seeker_id)` (UNIQUE), FK `Task.id` (Restrict), FK `User.id` (Restrict) |
| **13** | `TaskAssignment`       | `task_assignments`       | Contractual award linking Task, Seeker, and Application     | `id` (UUID)           | `task_id` (UNIQUE), `application_id` (UNIQUE), FK `seeker_id` (Restrict)          |
| **14** | `WorkSubmission`       | `work_submissions`       | Versioned deliverables, external URLs, revision notes       | `id` (UUID)           | FK `assignment_id` (Restrict)                                                     |
| **15** | `SubmissionAttachment` | `submission_attachments` | Uploaded deliverable files & artifacts                      | `id` (UUID)           | FK `submission_id` (Cascade)                                                      |
| **16** | `LedgerAccount`        | `ledger_accounts`        | Double-entry chart of accounts (Asset, Liability, Fee)      | `id` (UUID)           | `account_code` (UNIQUE), FK `user_id` (SetNull)                                   |
| **17** | `JournalEntry`         | `journal_entries`        | Balanced financial event header with idempotency            | `id` (UUID)           | `entry_number` (BIGINT, UNIQUE), `idempotency_key` (UNIQUE)                       |
| **18** | `LedgerEntry`          | `ledger_entries`         | Balanced debit/credit transaction line items                | `id` (UUID)           | FK `journal_entry_id` (Restrict), FK `account_id` (Restrict)                      |
| **19** | `Wallet`               | `wallets`                | Operational balance cache for instant lookups               | `id` (UUID)           | FK `user_id` (UNIQUE, Restrict)                                                   |
| **20** | `EscrowHolding`        | `escrow_holdings`        | Platform balance reservation tracking per task              | `id` (UUID)           | FK `task_id` (UNIQUE, Restrict), FK `provider_id`, FK `seeker_id`                 |
| **21** | `Payout`               | `payouts`                | Student withdrawal requests and banking dispatches          | `id` (UUID)           | FK `user_id` (Restrict), `idempotency_key` (UNIQUE)                               |
| **22** | `PaymentWebhookEvent`  | `payment_webhook_events` | Raw webhook payload audit & replay prevention               | `id` (UUID)           | `event_id` (UNIQUE)                                                               |
| **23** | `RefreshToken`         | `refresh_tokens`         | Rotating JWT session tokens & family revocation             | `id` (UUID)           | FK `user_id` (Cascade), Index on `family_id`                                      |
| **24** | `Review`               | `reviews`                | Mutual post-completion ratings & qualitative feedback       | `id` (UUID)           | `(task_id, author_id)` (UNIQUE), FK `recipient_id` (Restrict)                     |
| **25** | `Conversation`         | `conversations`          | Task-scoped direct communication thread                     | `id` (UUID)           | FK `task_id` (SetNull), FK `participant_one`, FK `participant_two`                |
| **26** | `Message`              | `messages`               | Chat messages with read indicators                          | `id` (UUID)           | FK `conversation_id` (Cascade), FK `sender_id` (Restrict)                         |
| **27** | `Notification`         | `notifications`          | In-app user notifications and activity alerts               | `id` (UUID)           | FK `user_id` (Cascade), Index on `(user_id, is_read)`                             |
| **28** | `Report`               | `reports`                | Community moderation reports against users/tasks            | `id` (UUID)           | FK `reporter_id`, FK `reported_user_id`, FK `reported_task_id`                    |
| **29** | `Dispute`              | `disputes`               | Formal arbitration docket for contested contracts           | `id` (UUID)           | `task_id` (UNIQUE), FK `claimant_id`, FK `respondent_id`, FK `admin`              |
| **30** | `AdminAction`          | `admin_actions`          | Immutable security audit trail of administrative changes    | `id` (UUID)           | FK `admin_id` (Restrict), Index on `(target_entity, target_id)`                   |
| **31** | `SystemSetting`        | `system_settings`        | Dynamic platform configuration toggles & parameters         | `id` (UUID)           | `key` (UNIQUE)                                                                    |

---

## 4. Double-Entry General Ledger Financial Architecture

CampusConnect replaces naive balance columns with an immutable **Double-Entry General Ledger**. Every financial operation records a `JournalEntry` containing two or more balanced `LedgerEntry` line items satisfying:

$$\sum \text{Debits} = \sum \text{Credits}$$

### 4.1 System Chart of Accounts (`LedgerAccount`)

| Account Code | Account Name                  | Account Type | Purpose                                                                      |
| :----------- | :---------------------------- | :----------- | :--------------------------------------------------------------------------- |
| **`1010`**   | `ASSET_CASH_HOLDING`          | `ASSET`      | Operating and custody bank/gateway funds held on behalf of the platform      |
| **`2010`**   | `LIABILITY_PROVIDER_RESERVED` | `LIABILITY`  | Encumbered funds deposited by Providers for active task balance reservations |
| **`2020`**   | `LIABILITY_SEEKER_AVAILABLE`  | `LIABILITY`  | Available funds owed to Work Seekers (available for immediate withdrawal)    |
| **`2030`**   | `LIABILITY_PAYOUT_CLEARING`   | `LIABILITY`  | Funds in transit through payment rail / banking partner during payout        |
| **`4010`**   | `REVENUE_PLATFORM_FEES`       | `REVENUE`    | Platform service commission retained upon successful task completion         |

### 4.2 Standard Transaction Workflows

1. **Task Balance Reservation ($100 task):**
   - `DEBIT`: `ASSET_CASH_HOLDING` \$100.00
   - `CREDIT`: `LIABILITY_PROVIDER_RESERVED` \$100.00
   - _Impact:_ Provider funds are deposited and reserved; student is guaranteed compensation upon satisfactory deliverable approval.
2. **Deliverable Approved ($100 task with 10% platform fee):**
   - `DEBIT`: `LIABILITY_PROVIDER_RESERVED` \$100.00
   - `CREDIT`: `LIABILITY_SEEKER_AVAILABLE` \$90.00
   - `CREDIT`: `REVENUE_PLATFORM_FEES` \$10.00
   - _Impact:_ Reserved liability is settled; student wallet receives \$90.00; platform realizes \$10.00 commission.
3. **Contract Cancellation / Admin Refund ($100 refund):**
   - `DEBIT`: `LIABILITY_PROVIDER_RESERVED` \$100.00
   - `CREDIT`: `ASSET_CASH_HOLDING` (or Provider Balance) \$100.00
   - _Impact:_ Reserved liability is dissolved and returned to the Provider.
4. **Student Payout Disbursement ($90 payout):**
   - _Phase A (Request):_ `DEBIT`: `LIABILITY_SEEKER_AVAILABLE` \$90.00 $\rightarrow$ `CREDIT`: `LIABILITY_PAYOUT_CLEARING` \$90.00
   - _Phase B (Bank Dispatch Confirmed):_ `DEBIT`: `LIABILITY_PAYOUT_CLEARING` \$90.00 $\rightarrow$ `CREDIT`: `ASSET_CASH_HOLDING` \$90.00
   - _Phase C (Bank Reject / Failure):_ `DEBIT`: `LIABILITY_PAYOUT_CLEARING` \$90.00 $\rightarrow$ `CREDIT`: `LIABILITY_SEEKER_AVAILABLE` \$90.00

### 4.3 Ledger Validation Invariants

- **Idempotency Guarantee:** All payment webhooks, reservations, and payouts mandate a unique `idempotency_key`. Resubmissions return the existing transaction record without creating secondary journal lines.
- **Transactional Atomicity:** All ledger postings and wallet balance synchronizations execute strictly within an isolated database transaction (`prisma.$transaction`).
- **Auditability:** `LedgerEntry` and `JournalEntry` rows are append-only. Deleting or modifying a posted entry is strictly prohibited; corrections require an explicit compensatory reversal entry.

---

## 5. Task State Machine & Lifecycle Consistency

The authoritative `TaskStatus` enum enforces an 11-state workflow reconciled with the API contracts and frontend views:

```
[ DRAFT ] ------------> [ OPEN ] ------------> [ ASSIGNED ] ------------> [ IN_PROGRESS ]
                            |                        |                         |
                            v                        v                         v
                       [ CANCELLED ]           [ CANCELLED ]             [ UNDER_REVIEW ]
                                                                               |
                                                                               +---> [ REVISION_REQUESTED ]
                                                                               |            |
                                                                               |            v
                                                                               |      [ DISPUTED ]
                                                                               v            |
                                                                    [ PAYMENT_PENDING ] <---+
                                                                               |
                                                                               v
                                                                        [ COMPLETED ]
                                                                               |
                                                                               v
                                                                          [ CLOSED ]
```

| Task Status          | Permitted Preceding Statuses        | Initiating Role      | Invariants & Pre-Conditions                                     |
| :------------------- | :---------------------------------- | :------------------- | :-------------------------------------------------------------- |
| `DRAFT`              | Initial State                       | Task Provider        | Title, budget > 0, category selected                            |
| `OPEN`               | `DRAFT`                             | Task Provider        | Published to marketplace; open for proposals                    |
| `ASSIGNED`           | `OPEN`                              | Task Provider        | Exactly one applicant accepted; balance reserved in ledger      |
| `IN_PROGRESS`        | `ASSIGNED`                          | Work Seeker / System | Assignee acknowledges task / commences work                     |
| `UNDER_REVIEW`       | `IN_PROGRESS`, `REVISION_REQUESTED` | Work Seeker          | Deliverable files or external links submitted                   |
| `REVISION_REQUESTED` | `UNDER_REVIEW`                      | Task Provider        | Feedback notes provided; `revision_number < max_revisions`      |
| `DISPUTED`           | Active States                       | Seeker / Provider    | Max revisions exceeded, deadline elapsed, or terms breached     |
| `PAYMENT_PENDING`    | `UNDER_REVIEW`, `DISPUTED`          | Provider / Admin     | Deliverable approved; balanced ledger disbursement in progress  |
| `COMPLETED`          | `PAYMENT_PENDING`                   | System / Ledger      | Ledger settlement confirmed; student available balance credited |
| `CLOSED`             | `COMPLETED`                         | System               | Mutual reviews submitted or 14-day review window elapsed        |
| `CANCELLED`          | `DRAFT`, `OPEN`, `DISPUTED`         | Provider / Admin     | No active accepted candidate; unspent funds refunded            |

---

## 6. Migration and Database Setup Instructions

### Option A: Local Docker Container (Recommended)

If Docker is available, start the isolated PostgreSQL container:

```bash
# Start PostgreSQL 15 on port 5432
npm run db:up

# Apply schema migrations
npm run prisma:migrate

# Seed baseline taxonomies (roles, chart of accounts, categories)
npm run prisma:seed
```

### Option B: Local / Existing PostgreSQL Instance Configuration

If connecting to an existing PostgreSQL instance (e.g. PostgreSQL 15–18 installed on host), execute the following commands in `psql` to create the project-specific user and database:

```sql
-- 1. Create the project development user with password
CREATE USER campusconnect WITH PASSWORD 'campusconnect_secret';

-- 2. Create the project database
CREATE DATABASE campusconnect_db OWNER campusconnect;

-- 3. Grant schema permissions
GRANT ALL PRIVILEGES ON DATABASE campusconnect_db TO campusconnect;

\c campusconnect_db

GRANT ALL ON SCHEMA public TO campusconnect;
```

Update your `apps/api/.env` if using a custom username, password, or port:

```bash
DATABASE_URL=postgresql://campusconnect:campusconnect_secret@localhost:5432/campusconnect_db?schema=public
```

Then execute:

```bash
# Apply migrations to the database
npm run prisma:migrate

# Seed baseline taxonomy data
npm run prisma:seed
```

---

## 7. Backup and Recovery Considerations

1. **Logical Backups:** Run daily scheduled backups using `pg_dump`:
   ```bash
   pg_dump -h localhost -U campusconnect -F c -b -v -f campusconnect_backup.dump campusconnect_db
   ```
2. **Point-In-Time Recovery (PITR):** Enable PostgreSQL Write-Ahead Logging (`wal_level = replica`) and archive WAL segments to durable object storage.
3. **Database Reset Safeguards:** Never execute `prisma migrate reset` or `prisma db push --force-reset` on staging or production environments. All structural database changes must occur via versioned migration files in `apps/api/prisma/migrations/`.

---

## 8. Database Constraints & CHECK Invariants (Prompt 5)

Applied via migration `20261104010000_add_database_check_constraints`:

1. **Review Rating Range:** `rating >= 1 AND rating <= 5` on table `reviews`.
2. **Wallet Balances Non-Negative:** `available_balance >= 0.00`, `pending_balance >= 0.00`, and `lifetime_earnings >= 0.00` on table `wallets`.
3. **Task Budget & Parameters:** `budget > 0.00`, `max_revisions >= 0`, and `max_applicants > 0` on table `tasks`.
4. **Application & Assignment Amounts:** `proposed_rate > 0.00`, `estimated_days > 0` on table `applications`; `agreed_amount > 0.00` on table `task_assignments`.
5. **Work Submissions:** `revision_number >= 1` on table `work_submissions`.
6. **Financial Ledger & Escrow:** `amount > 0.00` on table `ledger_entries`; `gross_amount >= 0.00`, `platform_fee >= 0.00`, `net_amount >= 0.00` on table `escrow_holdings`; `amount > 0.00` on table `payouts`.

---

## 9. Database Seeding, Taxonomy Data & Development Test Environment (Prompt 5)

CampusConnect organizes seeding into two distinct tiers executed via [`apps/api/prisma/seed.ts`](file:///c:/Users/chakri/OneDrive/Desktop/Campus%20Connect/apps/api/prisma/seed.ts):

### Tier 1: Baseline Taxonomy (Safe for All Environments)

- **Roles:** `WORK_SEEKER`, `TASK_PROVIDER`, `ADMIN`.
- **Chart of Accounts:** 5 core accounts (`ASSET_CASH_HOLDING`, `LIABILITY_PROVIDER_RESERVED`, `LIABILITY_SEEKER_AVAILABLE`, `LIABILITY_PAYOUT_CLEARING`, `REVENUE_PLATFORM_FEES`).
- **Categories:** 24 curated categories in `apps/api/prisma/data/categories.json`.
- **Standardized Skills:** 49 unique skills across Technical, Design, Communication, and Business/Operations in `apps/api/prisma/data/skills.json`.
- **Institutional Domains:** 18 normalized academic email domains in `apps/api/prisma/data/domains.json` (e.g. `stanford.edu`, `berkeley.edu`, `ox.ac.uk`).

### Tier 2: Development Fixtures (Development & Testing ONLY)

- **9 Fictional Personas:**
  - 1 Platform Administrator: `admin.fixture@example.com`
  - 3 Task Providers: `provider.marcus@example.com` (Faculty), `provider.elena@example.com` (GSC President), `provider.david@example.com` (Economics)
  - 5 Work Seekers: `seeker.alex@example.com` (CS), `seeker.maya@example.com` (Bioengineering), `seeker.jordan@example.com` (Design), `seeker.liam@example.com` (English), `seeker.chloe@example.com` (Economics)
- **10 Realistic Lifecycle Tasks:**
  - `DRAFT`: Usability testing
  - `OPEN`: Algorithm tutoring (2 proposals)
  - `OPEN`: CRISPR literature search (1 shortlisted)
  - `ASSIGNED`: Hackathon poster design
  - `IN_PROGRESS`: Campus energy audit data entry
  - `UNDER_REVIEW`: Next.js event landing page (submission attached)
  - `REVISION_REQUESTED`: Survey statistical analysis (feedback attached)
  - `PAYMENT_PENDING`: Constitution proofreading (deliverable approved)
  - `COMPLETED`: Faculty research dataset cleaning (mutual reviews sealed)
  - `CANCELLED`: Outdated orientation flyer distribution

### Production Safety Safeguards

- If `NODE_ENV === 'production'`, development fixture seeding is strictly refused and throws an immediate fatal error.
- All development passwords use deterministic salted scrypt hashing (`hashDevPassword`). No plaintext passwords exist.
- All seeding operations use deterministic keys and Prisma `upsert` so repeated executions are 100% idempotent.
