# CAMPUSCONNECT — MASTER TECHNICAL SPECIFICATION

**Version:** 1.1.0-PROD  
**Author:** Principal Software Architect & Full-Stack Systems Design Lead  
**Status:** Approved Architecture Baseline (Correction Pass Applied)  
**Target Environment:** Node.js, Express.js, TypeScript, React 18+, Vite, Tailwind CSS, PostgreSQL, Prisma ORM

---

## TABLE OF CONTENTS

1. [Executive Summary & System Overview](#1-executive-summary--system-overview)
2. [Architectural Gap Analysis & Risk Mitigation](#2-architectural-gap-analysis--risk-mitigation)
3. [System Architecture & Component Topology](#3-system-architecture--component-topology)
4. [User Roles, Permissions & Access Control Matrix (RBAC)](#4-user-roles-permissions--access-control-matrix-rbac)
5. [Complete 28 Application Screens & UX Design System](#5-complete-28-application-screens--ux-design-system)
6. [Task Lifecycle, Workflows & State Machines](#6-task-lifecycle-workflows--state-machines)
7. [Database Architecture & Authoritative Entity Model](#7-database-architecture--authoritative-entity-model)
8. [Comprehensive RESTful API Module Specification](#8-comprehensive-restful-api-module-specification)
9. [Financial Ledger Architecture & Security](#9-financial-ledger-architecture--security)
10. [Authentication, Session & Student Verification Architecture](#10-authentication-session--student-verification-architecture)
11. [External Integrations & Service Abstraction Layers](#11-external-integrations--service-abstraction-layers)
12. [Project-Wide Development Rules & Engineering Standards](#12-project-wide-development-rules--engineering-standards)
13. [Owner Decisions Required (Product Decision Register)](#13-owner-decisions-required-product-decision-register)

---

## 1. EXECUTIVE SUMMARY & SYSTEM OVERVIEW

### 1.1 Mission & Value Proposition

**CampusConnect** is a specialized, production-ready student task marketplace web platform. It establishes a trusted, transparent, and legally sound ecosystem connecting two primary campus participants:

- **Work Seekers (Students):** College and university students seeking flexible, micro-task or project-based earning opportunities aligned with their schedules and academic skill sets.
- **Task Providers:** Faculty members, university departments, student clubs, campus organizations, local entrepreneurs, and fellow students who need vetted, reliable execution of academic, creative, administrative, technical, and campus-errand tasks.
- **System Administrators:** Operational staff maintaining platform integrity, moderating task listings, resolving disputes, enforcing policy compliance, verifying student credentials, and overseeing financial transactions.

### 1.2 Core Architectural Tenants

1. **Dynamic Database Primacy:** No hardcoded business records (tasks, users, categories, applications, reviews, balances, notifications). All UI state is derived from authenticated REST APIs interacting with a normalized PostgreSQL relational database. Seed data is strictly segregated for integration and local testing.
2. **Deterministic State Transitions:** Task progression (`DRAFT` $\rightarrow$ `OPEN` $\rightarrow$ `ASSIGNED` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `UNDER_REVIEW` $\rightarrow$ `REVISION_REQUESTED` $\rightarrow$ `PAYMENT_PENDING` $\rightarrow$ `COMPLETED` $\rightarrow$ `CLOSED`, with branching for `DISPUTED` and `CANCELLED`) is governed by strict server-side state machines with atomic database transactions.
3. **Defense-in-Depth Security:** Every endpoint implements layered security: CORS, rate limiting, request validation, authentication via secure HTTP-only cookies/JWTs with database-tracked refresh token rotation, role-based authorization, object-level ownership checks (IDOR mitigation), and cryptographic integrity verification.
4. **Balanced Financial Ledger Integrity:** Monetary events utilize a true double-entry bookkeeping model (chart of accounts, journal entries, balanced debit/credit lines) with high-precision decimals (`DECIMAL(10,2)`), idempotency keys, and explicit webhook audit logs to eliminate race conditions, double payouts, and reconciliation errors.
5. **Modern, Responsive Visual Ergonomics:** A high-fidelity, accessible "Blue and White" design system engineered with Tailwind CSS and modular React TypeScript components, adhering to WCAG 2.1 AA compliance across all 28 identified screens.

---

## 2. ARCHITECTURAL GAP ANALYSIS & RISK MITIGATION

| Risk ID    | Identified Gap / Conflicting Requirement                                                                                                                       | Architectural Decision & Mitigation Strategy                                                                                                                                                                                                                                                         |
| :--------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **GAP-01** | **Universal `.edu` Assumption:** Not all academic institutions use `.edu` (e.g., `.ac.uk`, `.edu.in`, `.ac.in`, `.edu.au`).                                    | Implement a configurable `UniversityDomain` allowlist table. Separate **Email Verification** (ownership of email) from **Student Identity Verification** (academic proof via domain match or Student ID document upload).                                                                            |
| **GAP-02** | **Legal Escrow vs. Platform Balance Reservation:** Holding user funds legally classified as "escrow" requires chartered escrow licenses in many jurisdictions. | Clarify terminology and legal reality: the platform executes **Platform Balance Reservations / Escrow-Style Holding** under marketplace contractual terms unless an officially licensed third-party escrow API (e.g., Stripe Connect with separate merchant accounts) is integrated.                 |
| **GAP-03** | **Unbalanced Financial Ledger:** A single transaction table cannot guarantee accounting mathematical balance across platform liabilities and assets.           | Implement a true double-entry bookkeeping model with a Chart of Accounts (`LedgerAccount`), financial event headers (`JournalEntry`), and balanced debit/credit entries (`LedgerEntry`) enforcing $\sum \text{Debits} = \sum \text{Credits}$.                                                        |
| **GAP-04** | **Arbitrary 72-Hour Auto-Approval:** Silently releasing funds merely on a timer can trigger fraud, unauthorized payouts, and provider chargebacks.             | Replace unconditioned auto-payout with a configurable escalation engine (`SUBMISSION_REVIEW_WINDOW_HOURS`, default: 72h; `REMINDER_INTERVAL_HOURS`, default: 48h). At timeout, send escalation warnings and permit seeker payout requests or admin intervention, rather than automatic blind payout. |
| **GAP-05** | **Scattered Hardcoded Revision Limits:** Fixed revision counts scattered across services cause policy rigidity.                                                | Centralize configuration in `PLATFORM_MAX_REVISION_CYCLES` (default: 3) with per-task override capabilities, enforced in service-level validation.                                                                                                                                                   |
| **GAP-06** | **Task State Reconciliation:** Inconsistencies between task diagrams, enum definitions, and terminal states.                                                   | Establish a single authoritative 11-status lifecycle: `DRAFT`, `OPEN`, `ASSIGNED`, `IN_PROGRESS`, `UNDER_REVIEW`, `REVISION_REQUESTED`, `DISPUTED`, `PAYMENT_PENDING`, `COMPLETED`, `CANCELLED`, `CLOSED`.                                                                                           |
| **GAP-07** | **Insecure Session & Token Management:** Storing refresh tokens without rotation or revocation tracking risks persistent session hijacking.                    | Implement dedicated `RefreshToken` entity with SHA-256 token hashing, expiration, IP/User-Agent tracking, family UUID tracking, and instant breach revocation.                                                                                                                                       |
| **GAP-08** | **File Upload Security & Private Attachments:** Student submissions may contain proprietary academic work or sensitive files.                                  | Authenticated backend streaming proxy with MIME magic-byte verification, sanitized UUID filenames, 25MB limits, and strict service-level access control.                                                                                                                                             |

---

## 3. SYSTEM ARCHITECTURE & COMPONENT TOPOLOGY

### 3.1 Architecture Overview

```
                     +----------------------------------------------------+
                     |                 CLIENT TIER                        |
                     |  React 18 + TypeScript + Vite + Tailwind CSS       |
                     |  28 Screens / React Router 6 / TanStack Query v5   |
                     +-------------------------+--------------------------+
                                               |
                                     HTTPS / REST / WSS
                                               |
                     +-------------------------v--------------------------+
                     |                 API GATEWAY TIER                   |
                     |  Express.js Reverse Proxy & Global Middleware      |
                     |  - Helmet / Strict CORS / Rate Limiter             |
                     |  - Request Correlation ID / Winston JSON Logging   |
                     +-------------------------+--------------------------+
                                               |
        +--------------------------------------+--------------------------------------+
        |                                      |                                      |
+-------v---------------------+ +--------------v--------------+ +---------------------v-------+
|  AUTHENTICATION & SESSIONS  | |    CORE BUSINESS DOMAINS    | |  REAL-TIME & ASYNC SERVICES |
|  - JWT in HttpOnly Cookies  | |  - Tasks & Applications     | |  - WebSocket Gateway (Chat) |
|  - Refresh Token Rotation   | |  - Submissions & Revisions  | |  - Notification Broker      |
|  - RBAC & Ownership Guards  | |  - Double-Entry Ledger Svc  | |  - Timeout Escalation Worker|
+-----------------------------+ +-----------------------------+ +-----------------------------+
        |                                      |                                      |
        +--------------------------------------+--------------------------------------+
                                               |
                     +-------------------------v--------------------------+
                     |                DATA ACCESS LAYER                   |
                     |  Prisma ORM (Client, Schema, Versioned Migrations) |
                     +-------------------------+--------------------------+
                                               |
        +--------------------------------------+--------------------------------------+
        |                                                                             |
+-------v-------------------------+                               +-------------------v-------+
|   POSTGRESQL RELATIONAL DB      |                               |  EXTERNAL CLOUD SERVICES  |
|   - 29 Authoritative Models     |                               |  - Object Storage Adapter |
|   - Balanced Ledger Tables      |                               |  - Payment Gateway Adapter|
|   - Row-Level Locking / ACID    |                               |  - Transactional Email Svc|
+---------------------------------+                               +---------------------------+
```

### 3.2 Tier Responsibilities

#### A. Frontend Tier (Client)

- **Framework:** React 18 with TypeScript compiled via Vite.
- **Routing:** React Router v6 with authenticated route wrappers (`<ProtectedRoute roles={['WORK_SEEKER']} />`).
- **State Management:** TanStack Query v5 for server state caching, background invalidation, and optimistic UI mutations; Zustand for lightweight client UI state (theme, active role, global modals).
- **Form Management:** React Hook Form with Zod schema validation mirroring backend contracts.
- **Styling:** Tailwind CSS with standardized design tokens (CampusConnect Blue & White palette), Lucide React icons, and accessible Headless UI primitives.

#### B. Backend Tier (Server)

- **Runtime & Language:** Node.js (v20+ LTS) with TypeScript (Strict Mode).
- **Layered Architecture:**
  1. **Route Layer (`/routes`):** HTTP verbs, URL routes, middleware pipelines, and controller mappings.
  2. **Controller Layer (`/controllers`):** Input extraction, status code mapping, response serialization.
  3. **Service Layer (`/services`):** Core domain logic, state machines, ledger entry generation, invariant enforcement.
  4. **Data Access Layer (`/repositories` & Prisma):** Direct PostgreSQL transactions, parameterized queries.
- **Middleware Pipeline:**
  - `requestLogger`: Winston JSON logging with unique `x-request-id`.
  - `rateLimiter`: IP and user throttling.
  - `authenticate`: Validates short-lived JWT from `HttpOnly` cookie.
  - `authorize(roles)`: Role-based authorization.
  - `validateRequest(zodSchema)`: Validates body, query, and params before controller invocation.
  - `errorHandler`: Global error catcher returning standardized JSON errors.

#### C. Database Tier (Persistence)

- **Database Engine:** PostgreSQL 15+.
- **ORM & Migrations:** Prisma ORM with versioned SQL migrations (`prisma/migrations`).
- **Integrity Invariants:** Foreign keys with strict constraints, composite indexes, double-entry balanced lines, and UTC timestamps.

---

## 4. USER ROLES, PERMISSIONS & ACCESS CONTROL MATRIX (RBAC)

### 4.1 Role Definitions

1. **Work Seeker (`ROLE_WORK_SEEKER`):** Student discovering tasks, submitting proposals, executing deliverables, requesting payouts, messaging providers, and rating providers.
2. **Task Provider (`ROLE_TASK_PROVIDER`):** Individual, department, or organization posting tasks, funding balance reservations, selecting applicants, inspecting deliverables, requesting revisions, approving completions, and rating students.
3. **Administrator (`ROLE_ADMIN`):** Privileged operator managing users, verifying student documents, moderating content, arbitrating disputes, overriding transactions, and managing platform taxonomies and university domains.

### 4.2 Comprehensive Permissions Matrix

| Platform Action / Resource           |   Work Seeker   |  Task Provider   |  Platform Admin   | Verification & Guard Requirement                   |
| :----------------------------------- | :-------------: | :--------------: | :---------------: | :------------------------------------------------- |
| **Auth & Profile Management**        |                 |                  |                   |                                                    |
| Register, Login, Verify Email        |       Yes       |       Yes        | Yes (Invite/Seed) | Public / Rate Limited                              |
| Edit Personal Profile & Skills       |       Own       |       Own        |        Any        | `authenticate` + Self or Admin                     |
| Upload Student ID / Verification     |       Own       |       N/A        |    Review All     | File validation + Admin approval                   |
| **Task Discovery & Management**      |                 |                  |                   |                                                    |
| Browse / Search Active Tasks         |       Yes       |       Yes        |        Yes        | Public / Filtered `OPEN` status                    |
| View Full Task Details               |       Yes       |       Yes        |        Yes        | Authenticated                                      |
| Create New Task                      |       No        |       Yes        |        Yes        | `authorize('TASK_PROVIDER', 'ADMIN')`              |
| Edit / Delete Task                   |       No        | Own (Draft/Open) |        Any        | Provider owns task & status in `[DRAFT, OPEN]`     |
| Pause / Close / Reopen Task          |       No        |    Own (Open)    |        Any        | Provider owns task                                 |
| Moderate / Cancel Inappropriate Task |       No        |        No        |        Yes        | `authorize('ADMIN')` + Audit Log                   |
| **Applications & Assignments**       |                 |                  |                   |                                                    |
| Apply for Task                       |       Yes       |        No        |        No         | Verified Seeker + Task `OPEN` + No prior app       |
| Withdraw Application                 |  Own (Pending)  |        No        |        No         | Seeker owns app + status is `PENDING`              |
| View Applicants for Task             |       No        |    Own Tasks     |     All Tasks     | Provider owns task or Admin                        |
| Shortlist / Reject Applicant         |       No        |    Own Tasks     |     Override      | Provider owns task                                 |
| Accept Applicant & Reserve Balance   |       No        |    Own Tasks     |     Override      | Provider owns task + Balance reservation confirmed |
| **Work Execution & Submissions**     |                 |                  |                   |                                                    |
| View Assigned Tasks                  |  Own Assigned   |    Own Posted    |        All        | Ownership check                                    |
| Submit Work Deliverables             |  Own Assigned   |        No        |        No         | Assignee + status in `[ASSIGNED, REVISION_REQ]`    |
| Review Submission (Approve/Revise)   |       No        |    Own Tasks     |     Override      | Task Provider owns assignment                      |
| Request Revisions                    |       No        |    Own Tasks     |     Override      | Valid notes + count < `MAX_REVISIONS`              |
| **Financials & Ledger**              |                 |                  |                   |                                                    |
| Fund Task Balance Reservation        |       No        |  Yes (Required)  |  Admin Override   | Webhook or payment confirmation                    |
| Release Payment to Seeker            | Auto on Approve | Trigger Approve  |     Override      | Atomic balanced ledger entry                       |
| View Personal Earnings & Ledger      |       Own       |       N/A        |   All Platform    | `authorize('WORK_SEEKER')`                         |
| Request Payout / Withdrawal          |       Own       |        No        |  Review/Process   | Available balance $\ge$ threshold                  |
| Admin Process / Reject Payout        |       No        |        No        |        Yes        | `authorize('ADMIN')` + Audit Log                   |
| **Disputes, Moderation & Taxonomy**  |                 |                  |                   |                                                    |
| Submit Report / File Dispute         |  Yes (Related)  |  Yes (Related)   |  Review/Resolve   | Assignment participant                             |
| Submit Dispute Evidence              |  Yes (Related)  |  Yes (Related)   |    Review All     | Assignment participant                             |
| Arbitrate Dispute / Adjust Ledger    |       No        |        No        |        Yes        | `authorize('ADMIN')` + Audit Entry                 |
| Rate & Review Counterparty           | Yes (Completed) | Yes (Completed)  |  Moderate/Delete  | Status `COMPLETED` + 1 review per party            |
| Manage Categories, Skills & Domains  |       No        |        No        |        Yes        | `authorize('ADMIN')`                               |

---

## 5. COMPLETE 28 APPLICATION SCREENS & UX DESIGN SYSTEM

### 5.1 Design System Tokens (Blue & White Palette)

- **Brand Deep Navy:** `#0F172A` (Slate 900 — Headings, high contrast text)
- **Brand Royal Blue:** `#1E40AF` (Blue 800 — Primary brand identity, hero headers)
- **Brand Bright Blue:** `#2563EB` (Blue 600 — Primary buttons, active tabs, focus rings)
- **Brand Light Sky:** `#38BDF8` (Sky 400 — Badges, accents, highlights)
- **Brand Ice Blue:** `#F0F7FF` (Blue 50 — Card surfaces, selected table rows)
- **Surface Pure White:** `#FFFFFF` (Card surfaces, input backgrounds)
- **Surface Off-White:** `#F8FAFC` (Slate 50 — Application page background)
- **Border Light:** `#E2E8F0` (Slate 200 — Dividers, form borders)
- **Status Badges:** Success Green (`#16A34A`), Warning Amber (`#D97706`), Danger Red (`#DC2626`), Info Cyan (`#0284C7`), Neutral Slate (`#4B5563`).

### 5.2 Screen Catalog & Specifications (All 28 Screens)

#### Category I: Public Pages (5 Screens)

- **Screen 01: Home Page (`/`):** Hero search for campus tasks, category grid, platform metrics (Completed Tasks, Student Earnings, Campuses), task carousel, testimonials, CTAs.
- **Screen 02: Registration Page (`/register`):** Role selector toggle, university selection, institutional or alternative email, password with strength meter, Terms of Service checkbox.
- **Screen 03: Login Page (`/login`):** Credential entry, "Remember Me" toggle, password recovery link, role-aware post-login redirect.
- **Screen 04: Password Recovery Page (`/forgot-password` & `/reset-password/:token`):** Email reset request form with anti-enumeration response; tokenized new password form.
- **Screen 05: Email Verification Page (`/verify-email/:token`):** Token validation screen with animated verification state and navigation to profile completion.

#### Category II: Account & Profile Management (3 Screens)

- **Screen 06: Role Selection & Workspace Switcher (`/select-role` / Header Modal):** Workspace context switcher for multi-role users (Work Seeker $\leftrightarrow$ Task Provider).
- **Screen 07: User Profile Page (`/profile/:id` & `/profile/me`):** Avatar, university affiliation, student verification badge, bio, skills, rating stars, completed task count, reviews list.
- **Screen 08: Edit Profile Page (`/profile/edit`):** Multi-tab interface:
  - Tab 1: Personal info (Name, Bio, Phone).
  - Tab 2: Skills & Academic Portfolio (Major, graduation year, portfolio links).
  - Tab 3: Student Verification (Document upload for Student ID / Enrollment verification).
  - Tab 4: Security (Password change, active sessions).

#### Category III: Dashboards (2 Screens)

- **Screen 09: Work Seeker Dashboard (`/dashboard/seeker`):** Metric cards (Available Earnings, Pending Balance, Active Tasks, Pending Applications), deadline countdown timeline, recommended tasks feed, notifications widget.
- **Screen 10: Task Provider Dashboard (`/dashboard/provider`):** Metric cards (Active Posted Tasks, Applicants Awaiting Review, In-Progress Tasks, Reserved Funds), urgent submissions awaiting review, fast task creator CTA.

#### Category IV: Work Seeker Experience (7 Screens)

- **Screen 11: Find Tasks Page (`/tasks`):** Text search, category chips, budget range slider, deadline filters, task type toggle (Remote / On-Campus / All), sort dropdown, responsive card grid.
- **Screen 12: Task Details Page (`/tasks/:id`):** Full scope of work, deliverable checklist, budget breakdown (gross, fees, net), provider reputation, deadline countdown, dynamic CTA button.
- **Screen 13: Apply for Task Page / Modal (`/tasks/:id/apply`):** Cover pitch, proposed rate, estimated delivery days, portfolio attachments, Zod client validation.
- **Screen 14: My Applications Page (`/seeker/applications`):** Applications table with status tabs (All, Pending, Shortlisted, Accepted, Rejected, Withdrawn), withdraw action dialog.
- **Screen 15: Assigned Tasks Page (`/seeker/assigned`):** Active contracts board grouped by urgency (Due Today, This Week, Later), provider chat shortcut, submit deliverable link.
- **Screen 16: Submit Work Page (`/tasks/:id/submit`):** Deliverable summary, external work URLs, multi-file uploader (up to 25MB each), revision changelog, academic integrity checkbox.
- **Screen 17: Earnings & Payouts Page (`/seeker/earnings`):** Financial summary cards (Available, Pending, Lifetime), itemized ledger table, "Request Payout" modal with payout method selection.

#### Category V: Task Provider Experience (5 Screens)

- **Screen 18: Post a Task Page (`/tasks/new` & `/tasks/:id/edit`):** 4-step wizard:
  - Step 1: Basics (Title, Category, Type: Remote/On-Campus, Location).
  - Step 2: Scope & Deliverables (Description, Checklist, Skills tags).
  - Step 3: Budget & Timeline (Budget, Deadline, Max Revisions).
  - Step 4: Preview & Publish / Save as Draft.
- **Screen 19: My Posted Tasks Page (`/provider/tasks`):** Management table with status filters, applicant counters, quick actions (Edit, View Applicants, Pause/Close Listing).
- **Screen 20: Applicants Page (`/tasks/:id/applicants`):** Pipeline view (Pending, Shortlisted, Rejected), pitch snippet, rating, "Shortlist", "Reject", and "Accept & Reserve Balance" actions.
- **Screen 21: Applicant Profile Modal / Page (`/applicants/:id`):** Deep-dive candidate profile, verified student badge, past reviews, task completion metrics.
- **Screen 22: Review Submission Page (`/tasks/:id/review-submission`):** Deliverable files viewer, external links checker, revision history, "Approve & Release Payment" modal, "Request Revision" modal.

#### Category VI: Shared Platform Features (2 Screens)

- **Screen 23: Notifications Page (`/notifications`):** Chronological activity stream with filter tabs (All, Tasks, Financials, Messages, System), mark all as read action.
- **Screen 24: Ratings & Reviews Screen / Modal (`/tasks/:id/rate`):** Double-blind 1–5 star review submission (Communication, Quality, Timeliness), written review, sealed until mutual completion or 14 days.

#### Category VII: Platform Administration (4 Screens)

- **Screen 25: Admin Dashboard (`/admin`):** Platform metrics, total volume, active users, escrow balance under custody, dispute counts, telemetry charts.
- **Screen 26: User Management Page (`/admin/users`):** User directory, student ID verification approval drawer, suspend/reactivate controls, payout processing sub-tab.
- **Screen 27: Task & Content Moderation Page (`/admin/tasks`):** Flagged task queue, keyword moderation alerts, taxonomy and university domain management tabs.
- **Screen 28: Reports & Disputes Resolution Center (`/admin/disputes`):** Split-view arbitration chamber: contract briefing, submissions, chat log, binding ruling actions (100% Student, 100% Provider, Split).

---

## 6. TASK LIFECYCLE, WORKFLOWS & STATE MACHINES

### 6.1 Unified Task State Machine Diagram

```
                     +-------------------+
                     |      DRAFT        |
                     +---------+---------+
                               | (Provider Publishes)
                               v
                     +-------------------+
        +----------> |       OPEN        | <------------------------------------+
        |            +---------+---------+                                      |
        |                      | (Provider Accepts Applicant                    |
        |                      |  & Funds Balance Reservation)                  |
        |                      v                                                |
        |            +-------------------+                                      |
        |            |     ASSIGNED      |                                      |
        |            +---------+---------+                                      |
        |                      | (Seeker Starts Work)                           |
        |                      v                                                |
(Assignment Cancelled/       +-------------------+                              |
 Seeker Default prior to     |    IN_PROGRESS    | -----------------------------+
 Work Deliverable)           +---------+---------+
                               | (Seeker Submits Deliverable)
                               v
                     +-------------------+ <--------------------+
                     |   UNDER_REVIEW    |                      |
                     +----+---------+----+                      |
                          |         | (Provider Requests        |
           (Provider      |         |  Revision < Limit)        |
            Approves)     |         v                           |
                          |  +--------------------+             |
                          |  | REVISION_REQUESTED | ------------+
                          |  +---------+----------+ (Seeker Resubmits)
                          |            | (Max Revisions Exceeded /
                          |            |  Deadlock / Non-Response)
                          |            v
                          |  +--------------------+
                          |  |      DISPUTED      |
                          |  +---------+----------+
                          |            | (Admin Rulings)
                          v            v
                     +-------------------+
                     |  PAYMENT_PENDING  | (Settlement in Transit)
                     +---------+---------+
                               | (Ledger Settlement Finalized)
                               v
                     +-------------------+
                     |     COMPLETED     |
                     +---------+---------+
                               | (Mutual Reviews Sealed / Window Elapsed)
                               v
                     +-------------------+
                     |      CLOSED       |
                     +-------------------+

* Terminal Cancellation State:
  [ CANCELLED ] (From DRAFT, OPEN, or following Admin Dispute Refund)
```

### 6.2 Application State Machine

```
[ PENDING ] --------> [ SHORTLISTED ] --------> [ ACCEPTED ] (Transitions task to ASSIGNED)
     |                       |
     |                       +----------------> [ REJECTED ]
     |
     +----------------------------------------> [ WITHDRAWN ] (By Seeker prior to Accept)
```

### 6.3 State Transition Validation Matrix

| Entity          | Current State        | Target State                    | Permitted Initiator    | Invariant Prerequisites & Pre-Conditions                                       | Failure / Error Handling                                |
| :-------------- | :------------------- | :------------------------------ | :--------------------- | :----------------------------------------------------------------------------- | :------------------------------------------------------ |
| **Task**        | `DRAFT`              | `OPEN`                          | Task Provider          | Title, Budget > 0, Category, and Deadline in future present.                   | Returns 400 with missing field errors.                  |
| **Task**        | `OPEN`               | `ASSIGNED`                      | Task Provider / System | Exactly one applicant selected; balance reservation ledger entry confirmed.    | Aborts transaction if balance reservation fails.        |
| **Task**        | `ASSIGNED`           | `IN_PROGRESS`                   | Work Seeker / System   | Seeker acknowledges assignment or uploads work in progress.                    | Returns 403 if user is not assignee.                    |
| **Task**        | `IN_PROGRESS`        | `UNDER_REVIEW`                  | Work Seeker            | Deliverable files or external links attached; submitted prior to cancellation. | Returns 400 if deliverables empty.                      |
| **Task**        | `UNDER_REVIEW`       | `REVISION_REQUESTED`            | Task Provider          | Detailed remarks provided; `revision_count < MAX_REVISIONS`.                   | Returns 400 if max revisions exceeded; prompts dispute. |
| **Task**        | `REVISION_REQUESTED` | `UNDER_REVIEW`                  | Work Seeker            | Resubmission contains updated deliverable artifacts and change summary.        | Returns 400 if empty resubmission.                      |
| **Task**        | `UNDER_REVIEW`       | `PAYMENT_PENDING`               | Task Provider          | Provider confirms satisfaction; settlement transaction queued.                 | Returns 400 if already approved or disputed.            |
| **Task**        | `PAYMENT_PENDING`    | `COMPLETED`                     | System / Ledger        | Balanced ledger entries written; funds credited to student available balance.  | Alert logged if balance settlement fails.               |
| **Task**        | `COMPLETED`          | `CLOSED`                        | System                 | Mutual reviews submitted by both parties OR 14-day review window elapsed.      | Auto-closed by background cron worker.                  |
| **Task**        | Any Active           | `DISPUTED`                      | Seeker / Provider      | Revision limit hit, deadline lapsed, or contract breach reported.              | Locks task; alerts admin and parties.                   |
| **Task**        | `DISPUTED`           | `PAYMENT_PENDING` / `CANCELLED` | Platform Admin         | Formal dispute ruling recorded with documented arbitration reasoning.          | Atomic balance adjustment per ruling.                   |
| **Task**        | `DRAFT`/`OPEN`       | `CANCELLED`                     | Task Provider          | No active accepted assignments; zero funds encumbered.                         | Soft-deletes or cancels listing.                        |
| **Application** | `PENDING`            | `SHORTLISTED`                   | Task Provider          | Task is currently in `OPEN` state.                                             | Returns 400 if task not open.                           |
| **Application** | `PENDING`            | `WITHDRAWN`                     | Work Seeker            | Task has not transitioned to `ASSIGNED`; applicant not accepted.               | Returns 400 if already accepted.                        |
| **Application** | `PENDING`            | `ACCEPTED`                      | Task Provider          | Exactly one accepted applicant per task; balance reserved atomically.          | Other pending applications marked `REJECTED`.           |

### 6.4 Cancellations, Deadlines & Dispute Escalation

1. **Cancellation Prior to Assignment:** A Task Provider may cancel a `DRAFT` or `OPEN` task at any time with zero financial penalty.
2. **Assignment Termination & Missed Deadlines:**
   - If the task deadline lapses without a submission, the system marks the assignment `OVERDUE` and sends urgent alerts.
   - Provider can either: (a) Grant a deadline extension, or (b) Request Contract Termination.
   - If student is unresponsive for $>48$ hours past deadline, Provider can terminate assignment, returning reserved funds to Provider's available balance and setting task back to `OPEN` or `CANCELLED`.
3. **Submission Review Escalation (Replacing Blind Auto-Approval):**
   - Configurable review window: `SUBMISSION_REVIEW_WINDOW_HOURS` (default: 72 hours).
   - Configurable reminder window: `REMINDER_INTERVAL_HOURS` (default: 48 hours).
   - At timeout, the system does **not** silently disburse funds. Instead, it enters `ESCALATION_PENDING`, alerting the Provider with high priority and allowing the Seeker to click "Request Payment Escalation" to notify Administrators for intervention.
   - If the platform owner explicitly activates the configuration `ENABLE_TIMEOUT_AUTO_APPROVAL = true`, auto-approval executes with an explicit audit log entry `SYSTEM_TIMEOUT_AUTO_APPROVAL`.
4. **Configurable Revision Limits:**
   - Central setting `PLATFORM_MAX_REVISION_CYCLES` (default: 3).
   - Once revision count equals this limit, the "Request Revision" action is disabled; Provider must either approve or escalate to `DISPUTED`.

---

## 7. DATABASE ARCHITECTURE & AUTHORITATIVE ENTITY MODEL

### 7.1 Authoritative Relational Standards

- **Engine:** PostgreSQL 15+.
- **Primary Keys:** UUIDv4 (`gen_random_uuid()`) on all entity tables.
- **Precision:** `DECIMAL(10,2)` for all monetary balances and ledger entries.
- **Timestamps:** UTC `TIMESTAMPTZ` with defaults (`CURRENT_TIMESTAMP`).
- **Soft Deletion:** `deleted_at TIMESTAMPTZ NULL` on primary business entities (`users`, `tasks`, `reviews`).

### 7.2 Complete 29 Authoritative Prisma Models Inventory

```
+----------------------------------------------------------------------------------------------------+
|                                    CAMPUSCONNECT DATA MODEL                                        |
+----------------------------------------------------------------------------------------------------+
  [User] 1---* [UserRole] *---1 [Role]
  [User] 1---1 [UserProfile]
  [User] 1---* [UserSkill] *---1 [Skill]
  [User] 1---* [RefreshToken]
  [User] 1---1 [Wallet]
  [User] 1---* [Task (Provider)]
  [User] 1---* [Application (Seeker)]
  [User] 1---* [TaskAssignment (Seeker)]
  [User] 1---* [Payout]
  [User] 1---* [Notification]
  [User] 1---* [AdminAction]

  [UniversityDomain] (Allowlist for email domain verification)

  [TaskCategory] 1---* [Task]
  [Task] 1---* [TaskSkill] *---1 [Skill]
  [Task] 1---* [TaskAttachment]
  [Task] 1---* [Application]
  [Task] 1---1 [TaskAssignment]
  [Task] 1---1 [EscrowHolding]
  [Task] 1---1 [Dispute]

  [TaskAssignment] 1---* [WorkSubmission]
  [WorkSubmission] 1---* [SubmissionAttachment]

  [LedgerAccount] 1---* [LedgerEntry]
  [JournalEntry] 1---* [LedgerEntry]
  [PaymentWebhookEvent] (Raw webhook idempotency & payload log)

  [Conversation] 1---* [Message]
  [Report] (Community flagging)
  [Review] (Mutual ratings)
```

#### Detailed Model Specifications

1. **`User`:** `id` (UUID, PK), `email` (VARCHAR(255), UNIQUE), `password_hash` (VARCHAR(255)), `status` (ENUM: `PENDING_VERIFICATION`, `ACTIVE`, `SUSPENDED`, `DEACTIVATED`), `is_email_verified` (BOOLEAN, DEFAULT FALSE), `email_verification_token` (VARCHAR(255), NULL), `password_reset_token` (VARCHAR(255), NULL), `password_reset_expires_at` (TIMESTAMPTZ, NULL), `last_login_at` (TIMESTAMPTZ, NULL), `created_at`, `updated_at`, `deleted_at`.
2. **`Role`:** `id` (INT, PK), `name` (VARCHAR(50), UNIQUE: `WORK_SEEKER`, `TASK_PROVIDER`, `ADMIN`), `description` (TEXT).
3. **`UserRole`:** `user_id` (UUID, FK $\rightarrow$ `User.id`), `role_id` (INT, FK $\rightarrow$ `Role.id`). Composite PK `(user_id, role_id)`.
4. **`UserProfile`:** `id` (UUID, PK), `user_id` (UUID, UNIQUE, FK $\rightarrow$ `User.id`), `first_name` (VARCHAR(100)), `last_name` (VARCHAR(100)), `avatar_url` (VARCHAR(500)), `bio` (TEXT), `university_name` (VARCHAR(200)), `student_id_number` (VARCHAR(100)), `student_id_document_url` (VARCHAR(500)), `is_student_verified` (BOOLEAN, DEFAULT FALSE), `student_verification_method` (ENUM: `INSTITUTIONAL_EMAIL`, `DOCUMENT_UPLOAD`, `ADMIN_OVERRIDE`, `NONE`), `student_verification_status` (ENUM: `UNVERIFIED`, `PENDING_REVIEW`, `VERIFIED`, `REJECTED`), `phone_number` (VARCHAR(50)), `major` (VARCHAR(150)), `graduation_year` (INT), `portfolio_url` (VARCHAR(255)), `hourly_rate` (DECIMAL(10,2)), `created_at`, `updated_at`.
5. **`UniversityDomain`:** `id` (UUID, PK), `domain` (VARCHAR(100), UNIQUE, e.g. `stanford.edu`, `ox.ac.uk`), `university_name` (VARCHAR(200)), `is_active` (BOOLEAN, DEFAULT TRUE), `created_at`.
6. **`Skill`:** `id` (UUID, PK), `name` (VARCHAR(100), UNIQUE), `category` (VARCHAR(100)).
7. **`UserSkill`:** `user_id` (UUID, FK $\rightarrow$ `User.id`), `skill_id` (UUID, FK $\rightarrow$ `Skill.id`), `years_experience` (INT). Composite PK `(user_id, skill_id)`.
8. **`TaskCategory`:** `id` (UUID, PK), `name` (VARCHAR(100), UNIQUE), `slug` (VARCHAR(100), UNIQUE), `description` (TEXT), `icon_name` (VARCHAR(50)), `is_active` (BOOLEAN, DEFAULT TRUE).
9. **`Task`:** `id` (UUID, PK), `provider_id` (UUID, FK $\rightarrow$ `User.id`), `category_id` (UUID, FK $\rightarrow$ `TaskCategory.id`), `title` (VARCHAR(200)), `slug` (VARCHAR(250), UNIQUE), `description` (TEXT), `deliverables_description` (TEXT), `budget` (DECIMAL(10,2)), `task_type` (ENUM: `REMOTE`, `ON_CAMPUS`, `HYBRID`), `location` (VARCHAR(255)), `deadline` (TIMESTAMPTZ), `status` (ENUM: `DRAFT`, `OPEN`, `ASSIGNED`, `IN_PROGRESS`, `UNDER_REVIEW`, `REVISION_REQUESTED`, `DISPUTED`, `PAYMENT_PENDING`, `COMPLETED`, `CANCELLED`, `CLOSED`), `max_revisions` (INT, DEFAULT 3), `max_applicants` (INT, DEFAULT 25), `is_featured` (BOOLEAN, DEFAULT FALSE), `moderation_status` (ENUM: `APPROVED`, `FLAGGED`, `REJECTED`, DEFAULT `APPROVED`), `created_at`, `updated_at`, `deleted_at`.
10. **`TaskSkill`:** `task_id` (UUID, FK $\rightarrow$ `Task.id`), `skill_id` (UUID, FK $\rightarrow$ `Skill.id`). Composite PK `(task_id, skill_id)`.
11. **`TaskAttachment`:** `id` (UUID, PK), `task_id` (UUID, FK $\rightarrow$ `Task.id`), `file_name` (VARCHAR(255)), `file_url` (VARCHAR(500)), `file_size_bytes` (BIGINT), `mime_type` (VARCHAR(100)), `created_at`.
12. **`Application`:** `id` (UUID, PK), `task_id` (UUID, FK $\rightarrow$ `Task.id`), `seeker_id` (UUID, FK $\rightarrow$ `User.id`), `cover_note` (TEXT), `proposed_rate` (DECIMAL(10,2)), `estimated_days` (INT), `status` (ENUM: `PENDING`, `SHORTLISTED`, `ACCEPTED`, `REJECTED`, `WITHDRAWN`, DEFAULT `PENDING`), `created_at`, `updated_at`. UNIQUE `(task_id, seeker_id)`.
13. **`TaskAssignment`:** `id` (UUID, PK), `task_id` (UUID, UNIQUE, FK $\rightarrow$ `Task.id`), `application_id` (UUID, UNIQUE, FK $\rightarrow$ `Application.id`), `seeker_id` (UUID, FK $\rightarrow$ `User.id`), `agreed_amount` (DECIMAL(10,2)), `assigned_at` (TIMESTAMPTZ), `due_date` (TIMESTAMPTZ), `completed_at` (TIMESTAMPTZ, NULL), `status` (ENUM: `ACTIVE`, `SUBMITTED`, `REVISING`, `COMPLETED`, `TERMINATED`).
14. **`WorkSubmission`:** `id` (UUID, PK), `assignment_id` (UUID, FK $\rightarrow$ `TaskAssignment.id`), `revision_number` (INT, DEFAULT 1), `submission_notes` (TEXT), `external_links` (JSONB, NULL), `status` (ENUM: `SUBMITTED`, `APPROVED`, `REJECTED`, `REVISION_REQUESTED`), `feedback_notes` (TEXT, NULL), `submitted_at` (TIMESTAMPTZ), `reviewed_at` (TIMESTAMPTZ, NULL).
15. **`SubmissionAttachment`:** `id` (UUID, PK), `submission_id` (UUID, FK $\rightarrow$ `WorkSubmission.id`), `file_name` (VARCHAR(255)), `file_url` (VARCHAR(500)), `file_size_bytes` (BIGINT), `mime_type` (VARCHAR(100)), `uploaded_at`.
16. **`LedgerAccount`:** `id` (UUID, PK), `account_code` (VARCHAR(50), UNIQUE), `account_name` (VARCHAR(100)), `type` (ENUM: `ASSET`, `LIABILITY`, `EQUITY`, `REVENUE`, `EXPENSE`), `user_id` (UUID, NULL, FK $\rightarrow$ `User.id`), `is_system` (BOOLEAN, DEFAULT FALSE), `created_at`.
17. **`JournalEntry`:** `id` (UUID, PK), `entry_number` (BIGSERIAL, UNIQUE), `event_type` (ENUM: `BALANCE_RESERVATION`, `PAYMENT_RELEASE`, `PAYMENT_REFUND`, `PLATFORM_FEE`, `PAYOUT_DISBURSEMENT`), `related_task_id` (UUID, NULL, FK $\rightarrow$ `Task.id`), `idempotency_key` (VARCHAR(255), UNIQUE), `description` (VARCHAR(255)), `created_at`.
18. **`LedgerEntry`:** `id` (UUID, PK), `journal_entry_id` (UUID, NOT NULL, FK $\rightarrow$ `JournalEntry.id`), `account_id` (UUID, NOT NULL, FK $\rightarrow$ `LedgerAccount.id`), `direction` (ENUM: `DEBIT`, `CREDIT`), `amount` (`DECIMAL(10,2)`), `created_at`.
19. **`Wallet`:** `id` (UUID, PK), `user_id` (UUID, UNIQUE, FK $\rightarrow$ `User.id`), `available_balance` (`DECIMAL(10,2)`, DEFAULT 0.00), `pending_balance` (`DECIMAL(10,2)`, DEFAULT 0.00), `lifetime_earnings` (`DECIMAL(10,2)`, DEFAULT 0.00), `updated_at`. CHECK (`available_balance >= 0.00`), CHECK (`pending_balance >= 0.00`).
20. **`EscrowHolding`:** `id` (UUID, PK), `task_id` (UUID, UNIQUE, FK $\rightarrow$ `Task.id`), `provider_id` (UUID, FK $\rightarrow$ `User.id`), `seeker_id` (UUID, FK $\rightarrow$ `User.id`), `gross_amount` (`DECIMAL(10,2)`), `platform_fee` (`DECIMAL(10,2)`), `net_amount` (`DECIMAL(10,2)`), `status` (ENUM: `RESERVED`, `RELEASED`, `REFUNDED`, `SPLIT_ARBITRATED`), `reserved_at`, `released_at`.
21. **`Payout`:** `id` (UUID, PK), `user_id` (UUID, FK $\rightarrow$ `User.id`), `amount` (`DECIMAL(10,2)`), `payout_method` (VARCHAR(50)), `destination_details` (JSONB), `status` (ENUM: `REQUESTED`, `PROCESSING`, `COMPLETED`, `REJECTED`, `FAILED`), `failure_reason` (TEXT, NULL), `transaction_reference` (VARCHAR(255), NULL), `idempotency_key` (VARCHAR(255), UNIQUE), `requested_at`, `processed_at`.
22. **`PaymentWebhookEvent`:** `id` (UUID, PK), `provider` (VARCHAR(50)), `event_id` (VARCHAR(255), UNIQUE), `event_type` (VARCHAR(100)), `payload` (JSONB), `is_signature_verified` (BOOLEAN, DEFAULT FALSE), `processed_status` (ENUM: `PENDING`, `PROCESSED`, `FAILED`, `IGNORED`), `error_message` (TEXT, NULL), `created_at`.
23. **`RefreshToken`:** `id` (UUID, PK), `user_id` (UUID, FK $\rightarrow$ `User.id`, ON DELETE CASCADE), `token_hash` (VARCHAR(255), NOT NULL), `family_id` (UUID, NOT NULL), `is_revoked` (BOOLEAN, DEFAULT FALSE), `expires_at` (TIMESTAMPTZ, NOT NULL), `created_at` (TIMESTAMPTZ), `ip_address` (VARCHAR(45)), `user_agent` (VARCHAR(255)).
24. **`Review`:** `id` (UUID, PK), `task_id` (UUID, FK $\rightarrow$ `Task.id`), `author_id` (UUID, FK $\rightarrow$ `User.id`), `recipient_id` (UUID, FK $\rightarrow$ `User.id`), `rating` (INT, CHECK BETWEEN 1 AND 5), `comment` (TEXT), `is_public` (BOOLEAN, DEFAULT TRUE), `created_at`. UNIQUE `(task_id, author_id)`.
25. **`Conversation`:** `id` (UUID, PK), `task_id` (UUID, FK $\rightarrow$ `Task.id`), `participant_one_id` (UUID, FK $\rightarrow$ `User.id`), `participant_two_id` (UUID, FK $\rightarrow$ `User.id`), `updated_at`.
26. **`Message`:** `id` (UUID, PK), `conversation_id` (UUID, FK $\rightarrow$ `Conversation.id`, ON DELETE CASCADE), `sender_id` (UUID, FK $\rightarrow$ `User.id`), `message_body` (TEXT), `is_read` (BOOLEAN, DEFAULT FALSE), `created_at`.
27. **`Notification`:** `id` (UUID, PK), `user_id` (UUID, FK $\rightarrow$ `User.id`, ON DELETE CASCADE), `type` (ENUM: `APPLICATION_RECEIVED`, `APPLICATION_ACCEPTED`, `WORK_SUBMITTED`, `REVISION_REQUESTED`, `PAYMENT_RELEASED`, `DISPUTE_OPENED`, `SYSTEM_ALERT`), `title` (VARCHAR(200)), `body` (TEXT), `action_url` (VARCHAR(255)), `is_read` (BOOLEAN, DEFAULT FALSE), `created_at`.
28. **`Report`:** `id` (UUID, PK), `reporter_id` (UUID, FK $\rightarrow$ `User.id`), `reported_user_id` (UUID, NULL), `reported_task_id` (UUID, NULL), `reason` (VARCHAR(255)), `details` (TEXT), `status` (ENUM: `PENDING`, `RESOLVED`, `DISMISSED`), `created_at`.
29. **`Dispute`:** `id` (UUID, PK), `task_id` (UUID, UNIQUE, FK $\rightarrow$ `Task.id`), `claimant_id` (UUID, FK $\rightarrow$ `User.id`), `respondent_id` (UUID, FK $\rightarrow$ `User.id`), `dispute_reason` (TEXT), `evidence_links` (JSONB, NULL), `status` (ENUM: `OPEN`, `EVIDENCE_SUBMISSION`, `UNDER_ADMIN_REVIEW`, `RESOLVED`), `ruling_summary` (TEXT, NULL), `resolved_by_admin_id` (UUID, NULL, FK $\rightarrow$ `User.id`), `created_at`, `resolved_at`.
30. **`AdminAction`:** `id` (UUID, PK), `admin_id` (UUID, FK $\rightarrow$ `User.id`), `target_entity` (VARCHAR(50)), `target_id` (UUID), `action_type` (VARCHAR(100)), `before_state` (JSONB, NULL), `after_state` (JSONB, NULL), `ip_address` (VARCHAR(45)), `user_agent` (VARCHAR(255)), `created_at`.

---

## 8. COMPREHENSIVE RESTFUL API MODULE SPECIFICATION

All endpoints use `/api/v1/*` with standardized JSON wrapping `{ success: boolean, data, error, meta }`.

### 8.1 Authentication & User Management (`/api/v1/auth`, `/api/v1/users`)

- `POST /api/v1/auth/register`: Public. Body: `{ email, password, role, firstName, lastName, university }`.
- `POST /api/v1/auth/login`: Public. Body: `{ email, password }`. Issues JWT access token & database-backed refresh cookie.
- `POST /api/v1/auth/logout`: Authenticated. Revokes refresh token in database, clears cookies.
- `POST /api/v1/auth/refresh`: Public (Cookie required). Rotates refresh token; checks for token family reuse.
- `POST /api/v1/auth/forgot-password`: Public. Generates time-limited reset token.
- `POST /api/v1/auth/reset-password`: Public. Body: `{ token, newPassword }`.
- `GET  /api/v1/auth/me`: Authenticated. Returns authenticated user profile, active roles, and wallet summary.
- `GET  /api/v1/users/:id/profile`: Authenticated. Returns public profile, ratings, portfolio, and verified badge.
- `PUT  /api/v1/users/profile`: Authenticated (Self). Updates bio, major, graduation year, social links.
- `POST /api/v1/users/verify-student`: Authenticated (`WORK_SEEKER`). Multipart upload of student ID / enrollment proof.

### 8.2 Tasks & Taxonomy Module (`/api/v1/tasks`, `/api/v1/categories`, `/api/v1/skills`)

- `GET  /api/v1/categories`: Public. Returns active categories with task counts.
- `GET  /api/v1/skills`: Public. Returns searchable skill taxonomy.
- `GET  /api/v1/tasks`: Public. Query params: `search`, `category`, `minBudget`, `maxBudget`, `taskType`, `sort`, `page`, `limit`.
- `GET  /api/v1/tasks/:id`: Authenticated. Returns complete task briefing, attachments, provider rating.
- `POST /api/v1/tasks`: Authenticated (`TASK_PROVIDER`). Body: `{ title, categoryId, description, deliverables, budget, taskType, location, deadline, maxRevisions, skills: [] }`.
- `PUT  /api/v1/tasks/:id`: Authenticated (Provider Owner). Updates unassigned task details.
- `PATCH /api/v1/tasks/:id/status`: Authenticated (Provider Owner / Admin). Pause, close, or reopen open task.
- `DELETE /api/v1/tasks/:id`: Authenticated (Provider Owner / Admin). Soft-deletes unassigned task.

### 8.3 Applications & Candidate Vetting (`/api/v1/applications`, `/api/v1/assignments`)

- `POST /api/v1/tasks/:taskId/apply`: Authenticated (`WORK_SEEKER`). Submits application proposal.
- `GET  /api/v1/tasks/:taskId/applications`: Authenticated (Provider Owner). Lists candidates with pitch and ratings.
- `PATCH /api/v1/applications/:id/shortlist`: Authenticated (Provider Owner). Moves candidate to shortlisted.
- `PATCH /api/v1/applications/:id/reject`: Authenticated (Provider Owner). Rejects proposal with feedback.
- `POST /api/v1/applications/:id/accept`: Authenticated (Provider Owner). Accepts candidate, triggers balance reservation, generates `TaskAssignment`, updates task to `ASSIGNED`.
- `GET  /api/v1/seeker/applications`: Authenticated (`WORK_SEEKER`). Returns student's submitted proposals.
- `DELETE /api/v1/applications/:id`: Authenticated (Seeker Owner). Withdraws pending application.
- `GET  /api/v1/seeker/assignments`: Authenticated (`WORK_SEEKER`). Returns active assignments with deadlines.

### 8.4 Submissions, Revisions & Escalations (`/api/v1/submissions`)

- `POST /api/v1/assignments/:id/submit`: Authenticated (Assigned Seeker). Multipart: `{ submissionNotes, externalLinks, files: [] }`. Transitions task to `UNDER_REVIEW`.
- `GET  /api/v1/assignments/:id/submissions`: Authenticated (Assignment Participants / Admin). Lists deliverable revision history.
- `POST /api/v1/submissions/:id/approve`: Authenticated (Provider Owner). Approves deliverable, creates balanced ledger disbursement, transitions task to `PAYMENT_PENDING` $\rightarrow$ `COMPLETED`.
- `POST /api/v1/submissions/:id/request-revision`: Authenticated (Provider Owner). Body: `{ feedbackNotes }`. Enforces `revision_count < MAX_REVISIONS`.
- `POST /api/v1/submissions/:id/escalate-timeout`: Authenticated (Assigned Seeker). Alerts admin and provider when review window elapsed.

### 8.5 Financial Ledger, Wallets & Payouts (`/api/v1/wallets`, `/api/v1/payouts`, `/api/v1/payments`)

- `GET  /api/v1/wallets/me`: Authenticated. Returns user available balance, pending reserved balance, and ledger history.
- `POST /api/v1/wallets/reserve-balance`: Authenticated (`TASK_PROVIDER`). Funds task balance reservation.
- `POST /api/v1/payouts/request`: Authenticated (`WORK_SEEKER`). Body: `{ amount, payoutMethod, destinationDetails, idempotencyKey }`.
- `GET  /api/v1/payouts/history`: Authenticated (`WORK_SEEKER`). Student payout history.
- `POST /api/v1/payments/webhook`: Public (Signature Protected). Processes payment gateway events, verifies HMAC signatures, logs in `PaymentWebhookEvent`.

### 8.6 Communication, Reviews & Moderation (`/api/v1/conversations`, `/api/v1/notifications`, `/api/v1/reviews`, `/api/v1/disputes`)

- `GET  /api/v1/conversations`: Authenticated. User message threads.
- `GET  /api/v1/conversations/:id/messages`: Authenticated (Participant). Message history.
- `POST /api/v1/conversations/:id/messages`: Authenticated (Participant). Send message (triggers WebSocket event).
- `GET  /api/v1/notifications`: Authenticated. Activity alerts feed.
- `PATCH /api/v1/notifications/:id/read`: Authenticated. Marks alert as read.
- `PATCH /api/v1/notifications/mark-all-read`: Authenticated. Marks all alerts as read.
- `POST /api/v1/tasks/:taskId/reviews`: Authenticated (Assignment Participant). Double-blind review submission.
- `POST /api/v1/reports`: Authenticated. Submits report on offensive task/user.
- `POST /api/v1/disputes`: Authenticated (Assignment Participant). Files dispute on contract.
- `POST /api/v1/disputes/:id/evidence`: Authenticated (Dispute Participant). Uploads supporting dispute evidence.

### 8.7 Administration & Platform Governance (`/api/v1/admin/*`)

- `GET   /api/v1/admin/stats`: Admin. Platform metrics, GMV, dispute rates.
- `GET   /api/v1/admin/users`: Admin. Directory with status filters.
- `PATCH /api/v1/admin/users/:id/status`: Admin. Suspend or reactivate user.
- `GET   /api/v1/admin/verifications`: Admin. List pending student verification documents.
- `PATCH /api/v1/admin/verifications/:id`: Admin. Approve or reject student ID document.
- `GET   /api/v1/admin/payouts`: Admin. List pending withdrawal requests.
- `PATCH /api/v1/admin/payouts/:id/process`: Admin. Approve and disburse payout.
- `PATCH /api/v1/admin/payouts/:id/reject`: Admin. Reject payout, returning funds to user available balance.
- `GET   /api/v1/admin/tasks`: Admin. Moderate listings.
- `DELETE /api/v1/admin/tasks/:id`: Admin. Remove inappropriate listing.
- `GET   /api/v1/admin/disputes`: Admin. Arbitration queue.
- `POST  /api/v1/admin/disputes/:id/arbitrate`: Admin. Execute binding ruling with balanced ledger adjustment.
- `POST  /api/v1/admin/categories`: Admin. Create task category.
- `PUT   /api/v1/admin/categories/:id`: Admin. Update category.
- `POST  /api/v1/admin/skills`: Admin. Add standardized skill.
- `GET   /api/v1/admin/university-domains`: Admin. List approved domains.
- `POST  /api/v1/admin/university-domains`: Admin. Add approved domain.
- `GET   /api/v1/admin/audit-logs`: Admin. Immutable security logs.

---

## 9. FINANCIAL LEDGER ARCHITECTURE & SECURITY

### 9.1 Proper Double-Entry Ledger Formulation

CampusConnect operates on a true double-entry bookkeeping model. Every financial event creates a `JournalEntry` containing two or more balanced `LedgerEntry` records satisfying:
$$\sum \text{Debits} = \sum \text{Credits}$$

#### Chart of Accounts (`LedgerAccount` Inventory)

1. `ASSET_CASH_HOLDING` (1010): Platform operating/custody bank balance.
2. `LIABILITY_PROVIDER_RESERVED` (2010): Funds reserved by providers for active tasks.
3. `LIABILITY_SEEKER_AVAILABLE` (2020): Available funds owed to students.
4. `LIABILITY_PAYOUT_CLEARING` (2030): Funds pending external banking transfer.
5. `REVENUE_PLATFORM_FEES` (4010): Marketplace platform commission.

#### Standard Balanced Journal Entry Workflows

1. **Balance Reservation (Provider accepts applicant for \$100 task):**
   - Debit: `ASSET_CASH_HOLDING` \$100.00
   - Credit: `LIABILITY_PROVIDER_RESERVED` \$100.00
   - _Result: Provider funds are encumbered; student is guaranteed compensation upon satisfactory completion._

2. **Work Deliverable Approved (\$100 task with 10% platform fee):**
   - Debit: `LIABILITY_PROVIDER_RESERVED` \$100.00
   - Credit: `LIABILITY_SEEKER_AVAILABLE` \$90.00
   - Credit: `REVENUE_PLATFORM_FEES` \$10.00
   - _Result: Net earnings credited to student wallet available balance; fee recognized._

3. **Task Cancellation / Dispute Refund to Provider:**
   - Debit: `LIABILITY_PROVIDER_RESERVED` \$100.00
   - Credit: `LIABILITY_SEEKER_AVAILABLE` \$0.00
   - Credit: `ASSET_CASH_HOLDING` (or Provider Balance) \$100.00

4. **Student Payout Execution (\$90 payout requested):**
   - Step A (Request):
     - Debit: `LIABILITY_SEEKER_AVAILABLE` \$90.00
     - Credit: `LIABILITY_PAYOUT_CLEARING` \$90.00
   - Step B (Bank Transfer Confirmed):
     - Debit: `LIABILITY_PAYOUT_CLEARING` \$90.00
     - Credit: `ASSET_CASH_HOLDING` \$90.00
   - Step C (Payout Failed / Rejected):
     - Debit: `LIABILITY_PAYOUT_CLEARING` \$90.00
     - Credit: `LIABILITY_SEEKER_AVAILABLE` \$90.00

### 9.2 Transaction Atomicity & Idempotency

- **Atomic Balance Updates:** Executed strictly within `prisma.$transaction(...)` with row-level locks on user `Wallet` records.
- **Idempotency Keys:** Mandatory unique UUIDv4 on all payments, disbursements, and payouts. Resubmissions with identical keys return the existing transaction record without duplicate execution.
- **Webhook Audit Log:** All incoming payment webhooks are persisted in `PaymentWebhookEvent` prior to execution, verifying provider HMAC signatures to prevent replay attacks.

---

## 10. AUTHENTICATION, SESSION & STUDENT VERIFICATION ARCHITECTURE

### 10.1 Token Lifecycle & Database Session Tracking

1. **Access Token:** Short-lived JWT (15 minutes) stored in `HttpOnly`, `SameSite=Strict`, `Secure` cookie. Contains `userId`, `roles`, and `email`.
2. **Refresh Token:** Stored in database table `RefreshToken`. Contains SHA-256 token hash, expiration (7 days), IP address, and `family_id`.
3. **Token Rotation & Breach Detection:**
   - Every refresh request generates a new token pair and revokes the previous refresh token.
   - If an already-revoked refresh token is presented, the system detects a token reuse breach and revokes the **entire family** of tokens, instantly invalidating all sessions for that user.

### 10.2 Student Identity Verification Model

Email verification and Student Identity verification are strictly decoupled:

- **Email Verification (`is_email_verified`):** Confirms access to the registered email address via standard email token.
- **Student Identity Verification (`is_student_verified`):** Confirms current academic enrollment through one of four configurable paths:
  1. _Institutional Email Domain Match:_ Auto-approved if email matches an active domain in `UniversityDomain`.
  2. _Student ID Document Upload:_ Manual review by Admin of uploaded student ID, enrollment verification letter, or class schedule.
  3. _Admin Override:_ Manual verification badge granted directly by platform operators.
  4. _Third-Party Verification Adapter:_ Pluggable interface for identity providers (e.g. SheerID, StudentBeans).

---

## 11. EXTERNAL INTEGRATIONS & SERVICE ABSTRACTION LAYERS

All external cloud services are decoupled through TypeScript interfaces with local development fallback implementations:

```
+-------------------------------------------------------------+
|                      DOMAIN SERVICES                        |
+-------------------------------------------------------------+
       |                        |                       |
+------v--------------+  +------v-------------+  +------v-------------+
|   IEmailService     |  |   IStorageService  |  |   IPaymentGateway  |
+---------------------+  +--------------------+  +--------------------+
       |                        |                       |
+------v--------------+  +------v-------------+  +------v-------------+
| - SendGridAdapter   |  | - S3StorageAdapter |  | - StripeAdapter    |
| - ResendAdapter     |  | - LocalDiskAdapter |  | - SimulatedAdapter |
| - ConsoleDevAdapter |  |                    |  |                    |
+---------------------+  +--------------------+  +--------------------+
```

1. **Email Service (`IEmailService`):**
   - Transmits verification links, reset tokens, revision notices, and payout updates.
   - Local Dev: `ConsoleDevEmailService` prints email contents and tokens directly to terminal.
2. **Storage Service (`IStorageService`):**
   - Manages avatars, task attachments, student IDs, and work deliverables.
   - Local Dev: `LocalDiskStorageService` stores in isolated `/uploads` directory with authenticated backend streaming route.
3. **Payment & Settlement Gateway (`IPaymentGateway`):**
   - Processes customer payments and balance reservations.
   - Local Dev: `SimulatedLedgerGateway` performs atomic internal ledger balance reservations without requiring live external banking credentials.

---

## 12. PROJECT-WIDE DEVELOPMENT RULES & ENGINEERING STANDARDS

These 20 engineering standards govern all development prompts:

1. **Unified Monolithic Repository:** Single monorepo housing `/server` and `/client`.
2. **Single Database Source of Truth:** PostgreSQL via Prisma ORM for all persistent business state.
3. **Zero Static Mock Data in Production:** All dashboard metrics, tasks, balances, and notifications must originate from database queries.
4. **Zero Dead Ends or Broken Buttons:** Every interactive element must trigger an action, open a modal, or show an explicit disabled tooltip explaining prerequisites.
5. **Universal Schema Validation:** Dual-validation using Zod on both client forms and server route inputs.
6. **Cross-Role State Consistency:** Status mutations by one party must be immediately reflected in counterparty queries upon invalidation.
7. **Strict Server-Side RBAC:** Enforce authorization guards at the route and service level; never rely on UI hiding.
8. **Object-Level Ownership Checks (IDOR Defense):** Invariant check comparing `req.user.id` against resource owner before mutation or access to private deliverables.
9. **Zero Committed Secrets:** All credentials, keys, and tokens loaded from environment variables (`.env`).
10. **Bcrypt Password Security:** Passwords hashed with bcrypt (salt factor 12); plain-text passwords never logged.
11. **Component Modularity:** Reusable, accessible UI components in `/client/src/components/ui`.
12. **DRY Contracts:** Share TypeScript types and Zod schemas where appropriate.
13. **Non-Destructive Iteration:** Inspect existing files before editing; preserve working code.
14. **No Phantom Code / Silent Regressions:** Maintain feature parity across prompts without deleting earlier work.
15. **Segregated Seed Data:** Development seed scripts separated from production migrations.
16. **Versioned Prisma Migrations:** Database schema modified exclusively via `prisma migrate dev`.
17. **Standardized API Error Envelope:** All responses follow `{ success, data, error, meta }`.
18. **Responsive Ergonomics:** Flawless rendering on mobile (375px), tablet (768px), and desktop (1280px+).
19. **Defensive Financial Ledger:** Balance mutations executed only via double-entry journal transactions with idempotency keys.
20. **Security Auditability:** Record all administrative, dispute, and moderation events in `AdminAction`.

---

## 13. OWNER DECISIONS REQUIRED (PRODUCT DECISION REGISTER)

The following five architectural and business decisions require explicit resolution by the project owner. The implementation architecture has been designed modularly so that any choice can be accommodated without redesigning core systems.

### Decision 1: Target Market Scope & University Boundary

- **Question:** Is CampusConnect intended for a single university pilot, a multi-university network, or an open marketplace with student preference?
- **Available Options:**
  - **Option A (Single University Pilot):** Strict institutional domain matching (e.g. only Stanford students); tasks geofenced to one campus.
  - **Option B (Multi-University Network):** Configurable `UniversityDomain` allowlist; task search and user profiles filtered by campus; cross-campus applications allowed or restricted by task setting.
  - **Option C (Open Marketplace with Student Tier):** Anyone can register; verified university students receive an official "Verified Student" badge and exclusive access to student-only tasks.
- **Technical & Architectural Impact:**
  - Affects registration validation schemas, task search filtering facets (`campus_id`), and `UniversityDomain` seeding.
- **Impacted Implementation Prompts:** Prompts 2, 4, 5, 8, 10, 11, 14, 18.

### Decision 2: Payment & Payout Architecture

- **Question:** Should real online payment processing and student payouts be integrated immediately via an external provider, should payments initially be recorded manually/simulated, or should external hooks be prepared for later activation?
- **Available Options:**
  - **Option A (Live Gateway Integration Sandbox):** Connect Stripe Connect (Express/Custom accounts) in test mode for pre-authorizations, customer charges, and bank payouts.
  - **Option B (Simulated Internal Ledger & Manual Settlements):** The platform handles balance reservations and student earnings via internal double-entry ledger accounts; withdrawals are marked "Requested" and manually processed/settled offline by administrators.
  - **Option C (Hybrid Extensible Adapter):** Build the internal double-entry ledger as the primary system with a modular `IPaymentGateway` interface that defaults to internal balance reservation while providing turnkey configuration hooks for Stripe.
- **Technical & Architectural Impact:**
  - Affects external SDK dependencies, webhook signature verification pipelines, and KYC collection requirements on user profiles.
- **Impacted Implementation Prompts:** Prompts 2, 7, 17, 18, 19, 20, 24, 27.

### Decision 3: Real-Time Seeker-Provider Chat

- **Question:** Should CampusConnect include an in-app real-time direct messaging chat system, or should communication rely on task comment boards or verified email contact?
- **Available Options:**
  - **Option A (Full In-App Real-Time WebSocket Chat):** Bi-directional WebSocket server, conversation drawers on active tasks, typing indicators, and message persistence in PostgreSQL.
  - **Option B (Task Activity & Comment Stream):** Asynchronous threaded task messaging attached to assignments without a continuous WebSocket server.
  - **Option C (External Direct Contact):** Reveal counterparty verified email and phone number upon assignment acceptance, leaving communication to external tools.
- **Technical & Architectural Impact:**
  - Option A requires WebSocket server infrastructure, connection auth middleware, and client socket state management.
- **Impacted Implementation Prompts:** Prompts 3, 4, 6, 11, 12, 25, 27.

### Decision 4: Application Client Form Factor & PWA Support

- **Question:** Should the frontend be delivered solely as a responsive web application, or should it also be configured as an installable Progressive Web App (PWA)?
- **Available Options:**
  - **Option A (Responsive Web Application Only):** Pure SPA optimized for mobile, tablet, and desktop browsers without service workers.
  - **Option B (Installable PWA):** Add Web App Manifest (`manifest.json`), service worker asset caching, and mobile "Add to Home Screen" installation support.
- **Technical & Architectural Impact:**
  - Option B requires service worker build configuration (e.g. `vite-plugin-pwa`), cache invalidation handling, and offline fallback screens.
- **Impacted Implementation Prompts:** Prompts 2, 3, 11, 12, 23, 26, 29.

### Decision 5: Deployment & Infrastructure Target

- **Question:** What is the intended deployment target: local development and testing only, containerized cloud deployment, or a hybrid target?
- **Available Options:**
  - **Option A (Local Development & Testing Only):** Node.js and PostgreSQL running directly or via basic Docker Compose on the host machine.
  - **Option B (Fully Managed Cloud Infrastructure):** Containerized multi-stage Docker deployment targeted for AWS ECS/RDS, Render, or Railway + managed Supabase PostgreSQL.
  - **Option C (Cloud-Agnostic Containerized Deployment):** Production multi-stage `Dockerfile`, `docker-compose.yml`, Nginx reverse proxy configuration, and deployment runbooks adaptable to any cloud provider.
- **Technical & Architectural Impact:**
  - Affects environment variable templates, container build configurations, and CI/CD script setup.
- **Impacted Implementation Prompts:** Prompts 2, 3, 29, 30.

---

_End of Master Technical Specification (Version 1.1.0-PROD). Approved for Implementation Roadmap Alignment._
