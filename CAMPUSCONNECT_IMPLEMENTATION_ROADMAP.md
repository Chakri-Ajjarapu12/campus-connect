# CAMPUSCONNECT — 30-PROMPT MASTER IMPLEMENTATION ROADMAP

**Version:** 1.1.0-PROD  
**Project:** CampusConnect Student Task Marketplace  
**Structure:** 9 Development Phases | 30 Sequential Implementation Prompts  
**Architecture Reference:** [CAMPUSCONNECT_MASTER_SPEC.md](./CAMPUSCONNECT_MASTER_SPEC.md) (v1.1.0-PROD)

---

## 1. IMPLEMENTATION STRATEGY & DEPENDENCY GRAPH

Development proceeds in strict architectural sequence across nine phases, ensuring foundational data models, double-entry ledger structures, and security controls precede user-facing workflows:

```
+----------------------------------------------------------------------------------------------------+
| PHASE 1: Project Foundation & Tooling (Prompts 1-3)                                               |
| Monorepo setup, TypeScript configs, ESLint/Prettier, base directory architecture, Tailwind tokens. |
+-------------------------------------------------+--------------------------------------------------+
                                                  |
+-------------------------------------------------v--------------------------------------------------+
| PHASE 2: Database Schema & Backend Core (Prompts 4-7)                                              |
| PostgreSQL, 29 Prisma models, double-entry ledger tables, migrations, seed taxonomies & accounts.  |
+-------------------------------------------------+--------------------------------------------------+
                                                  |
+-------------------------------------------------v--------------------------------------------------+
| PHASE 3: Authentication, RBAC & Student Verification (Prompts 8-10)                               |
| JWT session cookies, RefreshToken family rotation, domain allowlist, student ID verification.      |
+-------------------------------------------------+--------------------------------------------------+
                                                  |
+-------------------------------------------------v--------------------------------------------------+
| PHASE 4: Frontend Design System & 28-Screen Shells (Prompts 11-13)                                 |
| 28-screen routing, Blue & White UI library, navigation shells, responsive state containers.       |
+-------------------------------------------------+--------------------------------------------------+
                                                  |
+-------------------------------------------------v--------------------------------------------------+
| PHASE 5: Work Seeker Core Experience (Prompts 14-17)                                              |
| Find tasks, filters, application proposals, assigned tasks, deliverable submissions, earnings.    |
+-------------------------------------------------+--------------------------------------------------+
                                                  |
+-------------------------------------------------v--------------------------------------------------+
| PHASE 6: Task Provider Core Experience (Prompts 18-20)                                            |
| Multi-step task wizard, candidate shortlisting, deliverable inspection, configurable revisions.   |
+-------------------------------------------------+--------------------------------------------------+
                                                  |
+-------------------------------------------------v--------------------------------------------------+
| PHASE 7: Platform Administration & Moderation (Prompts 21-23)                                     |
| Admin dashboard, user & ID moderation, task moderation, dispute arbitration chamber.              |
+-------------------------------------------------+--------------------------------------------------+
                                                  |
+-------------------------------------------------v--------------------------------------------------+
| PHASE 8: Balanced Financial Ledger & Communication (Prompts 24-26)                                |
| Balanced journal entries, webhook idempotency, payout requests, direct messaging, notifications.   |
+-------------------------------------------------+--------------------------------------------------+
                                                  |
+-------------------------------------------------v--------------------------------------------------+
| PHASE 9: End-to-End Integration, Testing & Production Readiness (Prompts 27-30)                   |
| Multi-user E2E test suites, security/IDOR audit, performance tuning, Docker containerization.     |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. DETAILED PHASE-BY-PHASE PROMPT SPECIFICATIONS

### PHASE 1: PROJECT FOUNDATION & TOOLING (PROMPTS 1–3)

#### Prompt 1: Project Analysis & Master Architecture Documentation

- **Status:** Completed (with Architecture Correction Pass Applied).
- **Objectives:** Complete system analysis, gap analysis, technology stack definition, authoritative 29-entity modeling, screen inventory (28 screens), 11-status task lifecycle, proper double-entry ledger architecture, configurable review timeouts and revision limits, Owner Decisions Register, and creation of `CAMPUSCONNECT_MASTER_SPEC.md` and `CAMPUSCONNECT_IMPLEMENTATION_ROADMAP.md`.
- **Validation Criteria:** Both specification documents present in project root; workspace remains unpolluted with application code.

#### Prompt 2: Monorepo Scaffolding & Environment Setup

- **Objectives:**
  - Initialize the root monorepo workspace containing `/server` and `/client`.
  - Configure root `package.json` with npm/pnpm workspace scripts (`dev`, `build`, `test`, `lint`).
  - Configure root TypeScript configurations (`tsconfig.base.json`).
  - Configure code quality tooling: ESLint, Prettier, and git pre-commit guidelines.
  - Setup environment variable templates: `server/.env.example` and `client/.env.example`.
  - _Architectural Safeguard:_ Ensure environment templates include modular configuration flags for unresolved Owner Decisions (e.g. `UNIVERSITY_DOMAIN_MODE`, `PAYMENT_GATEWAY_MODE`, `ENABLE_PWA`, `DEPLOYMENT_TARGET`) without hardcoding unilateral assumptions.
- **Key Deliverables:**
  - `package.json` (Root workspace config)
  - `tsconfig.base.json`
  - `.gitignore`, `.prettierrc`, `.eslintrc.cjs`
  - `server/.env.example`, `client/.env.example`
- **Verification:** `npm run lint` executes cleanly across workspaces without syntax or configuration errors.

#### Prompt 3: Frontend & Backend Toolchain Initialization

- **Objectives:**
  - Initialize Backend: Express.js + TypeScript scaffolding in `/server` with nodemon/tsx hot reloading, health check route (`/api/health`), and Winston logger.
  - Initialize Frontend: Vite + React 18 + TypeScript scaffolding in `/client` with Tailwind CSS and Lucide React icons.
  - Configure Tailwind theme tokens for CampusConnect's signature Blue and White design system (Slate 900 `#0F172A`, Blue 800 `#1E40AF`, Blue 600 `#2563EB`, Sky 400 `#38BDF8`, Blue 50 `#F0F7FF`).
  - Verify client-server proxying (`/api` routed from Vite dev server to Express port 5000).
- **Key Deliverables:**
  - `server/src/server.ts`, `server/src/app.ts`, `server/tsconfig.json`
  - `client/src/main.tsx`, `client/src/App.tsx`, `client/tailwind.config.js`, `client/vite.config.ts`
- **Verification:** Both servers spin up concurrently; frontend fetches `/api/health` and displays healthy status badge.

---

### PHASE 2: DATABASE & BACKEND CORE (PROMPTS 4–7)

#### Prompt 4: PostgreSQL & Authoritative 29-Model Prisma Schema Architecture

- **Objectives:**
  - Initialize Prisma in `/server/prisma`.
  - Formulate complete, normalized schema encompassing all **29 authoritative models** specified in Master Spec:
    1. `User`
    2. `Role`
    3. `UserRole`
    4. `UserProfile`
    5. `UniversityDomain`
    6. `Skill`
    7. `UserSkill`
    8. `TaskCategory`
    9. `Task`
    10. `TaskSkill`
    11. `TaskAttachment`
    12. `Application`
    13. `TaskAssignment`
    14. `WorkSubmission`
    15. `SubmissionAttachment`
    16. `LedgerAccount` (Chart of accounts)
    17. `JournalEntry` (Financial event header with idempotency key)
    18. `LedgerEntry` (Balanced debit/credit lines)
    19. `Wallet` (Operational user balance cache)
    20. `EscrowHolding` (Platform balance reservation record)
    21. `Payout` (Withdrawal tracking)
    22. `PaymentWebhookEvent` (Webhook audit & idempotency)
    23. `RefreshToken` (Database session & rotation store)
    24. `Review` (Ratings & feedback)
    25. `Conversation` (Chat thread)
    26. `Message` (Individual chat message)
    27. `Notification` (In-app alerts)
    28. `Report` (Community flagging)
    29. `Dispute` (Formal arbitration record)
    30. `AdminAction` (Administrative audit trail)
  - Define composite primary keys, unique constraints, foreign key referential actions, decimal precisions (`Decimal(10,2)`), and index optimizations.
- **Key Deliverables:**
  - `server/prisma/schema.prisma`
  - Initial database migration: `server/prisma/migrations/0_init/migration.sql`
- **Verification:** `npx prisma validate` passes with zero errors; migrations execute cleanly against PostgreSQL.

#### Prompt 5: Database Seeding & Taxonomy Data

- **Objectives:**
  - Create robust, idempotent database seed script (`server/prisma/seed.ts`).
  - Seed baseline Chart of Accounts (`ASSET_CASH_HOLDING`, `LIABILITY_PROVIDER_RESERVED`, `LIABILITY_SEEKER_AVAILABLE`, `LIABILITY_PAYOUT_CLEARING`, `REVENUE_PLATFORM_FEES`).
  - Seed baseline institutional domains (`stanford.edu`, `berkeley.edu`, `ox.ac.uk`, etc.).
  - Seed baseline taxonomies: Roles (`WORK_SEEKER`, `TASK_PROVIDER`, `ADMIN`), Categories (Tutoring, Web Dev, Errands, Design, etc.), 40+ standardized skills.
  - Seed test personas: 1 Admin, 3 Providers, 5 Seekers with varied skills, 10 Realistic tasks in varied lifecycle states.
- **Key Deliverables:**
  - `server/prisma/seed.ts`
  - `server/prisma/data/categories.json`, `server/prisma/data/skills.json`, `server/prisma/data/domains.json`
- **Verification:** Running `npx prisma db seed` successfully populates database tables; counts match expected test distributions.

#### Prompt 6: Backend Layered Architecture & Global Middleware

- **Objectives:**
  - Establish four-layer Express architecture: `/routes`, `/controllers`, `/services`, `/repositories`.
  - Implement enterprise middleware suite:
    - Security headers with `helmet`.
    - CORS configuration with origin allowlisting and credentials support.
    - Global rate limiting with `express-rate-limit`.
    - Request correlation ID generator (`x-request-id`) and JSON request logging.
    - Standardized API response serializer `{ success, data, error, meta }` and central error-handling middleware (`AppError`, `NotFoundError`, `UnauthorizedError`, `ValidationError`).
- **Key Deliverables:**
  - `server/src/middleware/errorHandler.ts`
  - `server/src/middleware/rateLimiter.ts`
  - `server/src/middleware/requestLogger.ts`
  - `server/src/utils/apiResponse.ts`, `server/src/utils/errors.ts`
- **Verification:** Unit test verifies that throwing `AppError(400, 'Invalid parameter')` returns structured JSON response with status code 400.

#### Prompt 7: Validation Pipelines & Service Abstraction Interfaces

- **Objectives:**
  - Setup universal request validation pipeline using Zod (`validateRequest` middleware).
  - Define domain service abstraction contracts:
    - `IEmailService` (with `ConsoleDevEmailService` implementation).
    - `IStorageService` (with `LocalDiskStorageService` for local attachment storage).
    - `IPaymentGateway` (with `SimulatedLedgerGateway` for atomic balance reservations).
- **Key Deliverables:**
  - `server/src/middleware/validateRequest.ts`
  - `server/src/services/contracts/IEmailService.ts`
  - `server/src/services/contracts/IStorageService.ts`
  - `server/src/services/contracts/IPaymentGateway.ts`
  - `server/src/services/implementations/*`
- **Verification:** Submitting invalid JSON payload to a validated test route returns HTTP 400 with path-specific Zod issue messages.

---

### PHASE 3: AUTHENTICATION & ACCOUNTS (PROMPTS 8–10)

#### Prompt 8: User Registration, Hashing & Email Verification

- **Objectives:**
  - Implement registration endpoint (`POST /api/v1/auth/register`).
  - Hash passwords using `bcrypt` (12 salt rounds).
  - Check email against `UniversityDomain` allowlist or accept general email based on configuration.
  - Separate email verification from student identity verification.
  - Implement email verification confirmation endpoint (`POST /api/v1/auth/verify-email`).
  - Wire transactional email dispatch via `IEmailService`.
- **Key Deliverables:**
  - `server/src/modules/auth/auth.routes.ts`
  - `server/src/modules/auth/auth.controller.ts`
  - `server/src/modules/auth/auth.service.ts`
  - `server/src/modules/auth/auth.schema.ts`
- **Verification:** Automated test registers a user, captures verification token, submits verification request, and verifies database status changes to `is_email_verified = true`.

#### Prompt 9: JWT Authentication, RefreshToken Family Rotation & RBAC Middleware

- **Objectives:**
  - Implement login endpoint (`POST /api/v1/auth/login`) issuing short-lived access JWT (15 mins) and long-lived refresh token (7 days) via `HttpOnly`, `SameSite=Strict` cookies.
  - Implement token refresh endpoint with database-backed `RefreshToken` rotation and family breach detection.
  - Implement logout endpoint (`POST /api/v1/auth/logout`) revoking the active refresh token and clearing cookies.
  - Implement authentication guard middleware (`authenticateToken`).
  - Implement role-based authorization guard middleware (`authorizeRoles('WORK_SEEKER', 'ADMIN')`).
- **Key Deliverables:**
  - `server/src/middleware/auth.ts`
  - `server/src/modules/auth/token.service.ts`
- **Verification:** Requests without cookie return 401; requests with student token attempting admin route return 403 Forbidden; reused refresh token revokes token family.

#### Prompt 10: User Profile Management & Student Identity Verification

- **Objectives:**
  - Implement profile retrieval (`GET /api/v1/users/:id/profile`, `GET /api/v1/auth/me`).
  - Implement profile update (`PUT /api/v1/users/profile`) supporting bio, skills, major, graduation year.
  - Implement Student ID document upload route (`POST /api/v1/users/verify-student`) with MIME magic-byte validation and storage through `IStorageService`.
  - Create admin verification endpoints (`GET /api/v1/admin/verifications`, `PATCH /api/v1/admin/verifications/:id`).
- **Key Deliverables:**
  - `server/src/modules/users/user.routes.ts`
  - `server/src/modules/users/user.controller.ts`
  - `server/src/modules/users/user.service.ts`
- **Verification:** Seeker can upload student ID document; admin can approve document; `is_student_verified` flips to true and is reflected in `/api/v1/auth/me`.

---

### PHASE 4: FRONTEND & SHARED UI (PROMPTS 11–13)

#### Prompt 11: Application Routing & Authentication Context

- **Objectives:**
  - Setup React Router v6 tree supporting all 28 identified screens.
  - Implement `AuthContext` with automatic session rehydration via `GET /api/v1/auth/me`.
  - Create route guards: `<PublicRoute>`, `<ProtectedRoute>`, and `<RoleGuard allowedRoles={[...]} />`.
  - Implement TanStack Query client provider with standardized cache invalidation policies.
- **Key Deliverables:**
  - `client/src/routes/AppRoutes.tsx`
  - `client/src/context/AuthContext.tsx`
  - `client/src/components/guards/ProtectedRoute.tsx`
  - `client/src/lib/queryClient.ts`, `client/src/lib/apiClient.ts` (Axios wrapper with interceptors)
- **Verification:** Navigating to `/dashboard/seeker` while unauthenticated automatically redirects to `/login` with return URL state.

#### Prompt 12: CampusConnect Design System Component Library

- **Objectives:**
  - Build reusable, accessible UI component library following the Blue & White visual identity:
    - Typography: Headings, paragraph styles, badge tokens.
    - Buttons: Primary (Blue 600), Secondary (Slate 100), Outline, Danger, with loading spinner states.
    - Inputs & Forms: `TextInput`, `Select`, `Textarea`, `Checkbox`, `FileInput`, with Zod form errors.
    - Feedback: `Badge` (Status pill mapping for tasks, payments, reviews), `Alert`, `ToastContainer`.
    - Modals & Drawers: Accessible dialog primitives with backdrop blur and keyboard focus trap.
    - Skeletons & Empty States: `TableSkeleton`, `CardSkeleton`, `EmptyState` placeholder.
- **Key Deliverables:**
  - `client/src/components/ui/Button.tsx`, `client/src/components/ui/Input.tsx`
  - `client/src/components/ui/Badge.tsx`, `client/src/components/ui/Modal.tsx`
  - `client/src/components/ui/Table.tsx`, `client/src/components/ui/EmptyState.tsx`
- **Verification:** Component story/preview page renders all variants across normal, hover, focused, disabled, and loading states without styling glitches.

#### Prompt 13: Application Shells, Navigation & Public Pages

- **Objectives:**
  - Implement responsive application layouts:
    - `PublicLayout`: Header with logo, nav links, auth buttons, footer.
    - `AppLayout`: Collapsible sidebar navigation, mobile drawer, topbar with active role badge switcher, notifications popover, user menu.
    - `AdminLayout`: High-contrast admin header and management sidebar.
  - Build Public Screens:
    - Screen 01: Home Page (`/`) with hero search, categories grid, testimonials.
    - Screen 02: Registration Page (`/register`).
    - Screen 03: Login Page (`/login`).
    - Screen 04: Password Recovery Page (`/forgot-password`).
    - Screen 05: Email Verification Page (`/verify-email/:token`).
  - Build Account Screens:
    - Screen 06: Role Selection Modal / Screen.
    - Screen 07: User Profile Page (`/profile/:id`).
    - Screen 08: Edit Profile Page (`/profile/edit`).
- **Key Deliverables:**
  - `client/src/layouts/PublicLayout.tsx`, `client/src/layouts/AppLayout.tsx`
  - `client/src/pages/public/*`
  - `client/src/pages/profile/*`
- **Verification:** User can register, log in, view and edit their profile, and switch active workspace contexts in the UI.

---

### PHASE 5: WORK SEEKER FEATURES (PROMPTS 14–17)

#### Prompt 14: Task Discovery, Search & Filtering (Screens 09 & 11)

- **Objectives:**
  - Backend: Implement `GET /api/v1/tasks` with full-text search, category filtering, budget ranges, remote/on-campus filter, and sorting.
  - Frontend:
    - Screen 09: Work Seeker Dashboard (`/dashboard/seeker`) with earnings summary cards, urgent deadlines, and recommended tasks.
    - Screen 11: Find Tasks Page (`/tasks`) with interactive search bar, multi-category pills, budget slider, sorting dropdown, and responsive task card grid.
- **Key Deliverables:**
  - `server/src/modules/tasks/task.service.ts` (search logic)
  - `client/src/pages/seeker/SeekerDashboardPage.tsx`
  - `client/src/pages/tasks/FindTasksPage.tsx`
  - `client/src/components/tasks/TaskCard.tsx`
- **Verification:** Typing search query updates task listing with debounced API requests; filtering by category returns exact matching records.

#### Prompt 15: Task Briefing & Application Submission (Screens 12 & 13)

- **Objectives:**
  - Backend: Implement `GET /api/v1/tasks/:id` and `POST /api/v1/tasks/:id/apply`. Ensure seeker cannot apply twice; ensure task is in `OPEN` status.
  - Frontend:
    - Screen 12: Task Details Page (`/tasks/:id`) rendering complete briefing, requirements, deadline countdown, provider reputation, and "Apply" button.
    - Screen 13: Apply for Task Page / Modal (`/tasks/:id/apply`) with pitch textarea, proposed completion days, rate confirmation, and Zod client validation.
- **Key Deliverables:**
  - `server/src/modules/applications/application.service.ts`
  - `client/src/pages/tasks/TaskDetailsPage.tsx`
  - `client/src/components/tasks/ApplyTaskModal.tsx`
- **Verification:** Student submits application; database record created; button changes to "Application Submitted" and prevents resubmission.

#### Prompt 16: Application Tracking & Assigned Tasks Management (Screens 14 & 15)

- **Objectives:**
  - Backend: Implement `GET /api/v1/seeker/applications` and `DELETE /api/v1/applications/:id` (withdraw application). Implement `GET /api/v1/seeker/assignments`.
  - Frontend:
    - Screen 14: My Applications Page (`/seeker/applications`) with status tabs (All, Pending, Shortlisted, Accepted, Rejected), withdraw button with confirmation dialog.
    - Screen 15: Assigned Tasks Page (`/seeker/assigned`) with status progress bar, direct contact button, and link to submit work.
- **Key Deliverables:**
  - `client/src/pages/seeker/MyApplicationsPage.tsx`
  - `client/src/pages/seeker/AssignedTasksPage.tsx`
- **Verification:** Student can withdraw pending application; once accepted, task transitions to Assigned Tasks view with active due date.

#### Prompt 17: Deliverable Submission & Student Earnings (Screens 16 & 17)

- **Objectives:**
  - Backend: Implement `POST /api/v1/assignments/:id/submit` (accepts multi-file uploads and external links). Implement `GET /api/v1/wallets/me` and `POST /api/v1/payouts/request` with idempotency.
  - Frontend:
    - Screen 16: Submit Work Page (`/tasks/:id/submit`) with drag-and-drop file uploader, external URLs input, deliverables checklist, and submission notes.
    - Screen 17: Student Earnings Page (`/seeker/earnings`) showing available balance, pending reserved balance, lifetime earnings, ledger table, and "Request Payout" modal.
- **Key Deliverables:**
  - `server/src/modules/submissions/submission.service.ts`
  - `server/src/modules/wallets/wallet.service.ts`
  - `client/src/pages/seeker/SubmitWorkPage.tsx`
  - `client/src/pages/seeker/EarningsPage.tsx`
- **Verification:** Student uploads submission deliverables; task status flips to `UNDER_REVIEW`; student wallet displays itemized pending and available balances.

---

### PHASE 6: TASK PROVIDER FEATURES (PROMPTS 18–20)

#### Prompt 18: Provider Dashboard & Task Creation Wizard (Screens 10 & 18)

- **Objectives:**
  - Backend: Implement `POST /api/v1/tasks` (with validation for future deadlines, positive budgets, and configurable `max_revisions`), `PUT /api/v1/tasks/:id`, and `DELETE /api/v1/tasks/:id`.
  - Frontend:
    - Screen 10: Task Provider Dashboard (`/dashboard/provider`) with active listings counter, pending applicants counter, reserved funds summary, and recent activity.
    - Screen 18: Post a Task Page (`/tasks/new`) as a clean 4-step wizard:
      - Step 1: Basic Information & Category.
      - Step 2: Scope, Deliverables & Skills tags.
      - Step 3: Budget, Task Type & Deadline.
      - Step 4: Preview & Publish / Save as Draft.
- **Key Deliverables:**
  - `client/src/pages/provider/ProviderDashboardPage.tsx`
  - `client/src/pages/tasks/PostTaskPage.tsx`
  - `client/src/components/tasks/TaskFormWizard.tsx`
- **Verification:** Provider completes wizard; task is created in database with `OPEN` status and immediately visible on Find Tasks page.

#### Prompt 19: Managing Posted Tasks & Candidate Vetting Pipeline (Screens 19, 20, 21)

- **Objectives:**
  - Backend: Implement `GET /api/v1/provider/tasks`, `PATCH /api/v1/tasks/:id/status` (pause/close/reopen), `GET /api/v1/tasks/:id/applications`, `PATCH /api/v1/applications/:id/shortlist`, `PATCH /api/v1/applications/:id/reject`, and `POST /api/v1/applications/:id/accept`.
  - Enforce atomic transaction on accept: locks balance reservation in double-entry ledger, assigns candidate, updates task to `ASSIGNED`, marks other applicants as `REJECTED`.
  - Frontend:
    - Screen 19: My Posted Tasks Page (`/provider/tasks`) with status filters, applicant counts, and pause/reopen controls.
    - Screen 20: Applicants Page (`/tasks/:id/applicants`) with candidate cards, shortlist toggle, reject button.
    - Screen 21: Applicant Profile Modal (`/applicants/:id`) showing student bio, verified badge, and past ratings.
- **Key Deliverables:**
  - `client/src/pages/provider/MyPostedTasksPage.tsx`
  - `client/src/pages/provider/ApplicantsPage.tsx`
  - `client/src/components/applicants/ApplicantProfileModal.tsx`
- **Verification:** Provider accepts applicant; balance reservation entry created; assignment record created; applicant sees task in Assigned Tasks immediately.

#### Prompt 20: Deliverable Review, Revisions & Payment Settlement (Screen 22)

- **Objectives:**
  - Backend: Implement `POST /api/v1/submissions/:id/approve`, `POST /api/v1/submissions/:id/request-revision`, and `POST /api/v1/submissions/:id/escalate-timeout`.
  - Approval logic atomically generates balanced ledger entries (debit reserved, credit student available, credit platform fee) and transitions task `UNDER_REVIEW` $\rightarrow$ `PAYMENT_PENDING` $\rightarrow$ `COMPLETED`.
  - Revision logic increments revision counter (capped at `max_revisions`), requires feedback notes, and sets task to `REVISION_REQUESTED`.
  - Enforce timeout escalation workflow (replacing blind auto-approval).
  - Frontend:
    - Screen 22: Review Submission Page (`/tasks/:id/review-submission`) showing deliverable attachments, file previews, external links, and revision history.
    - Action Dialogs: "Request Revision" modal and "Approve Work & Release Payment" confirmation dialog.
- **Key Deliverables:**
  - `client/src/pages/provider/ReviewSubmissionPage.tsx`
  - `client/src/components/submissions/RevisionRequestModal.tsx`
- **Verification:** Provider clicks "Approve"; balanced ledger journal entries created; student wallet available balance credited; task status marks `COMPLETED`.

---

### PHASE 7: PLATFORM ADMINISTRATION & GOVERNANCE (PROMPTS 21–23)

#### Prompt 21: Admin Dashboard & Telemetry Metrics (Screen 25)

- **Objectives:**
  - Backend: Implement `GET /api/v1/admin/stats` aggregating user registrations, GMV, balance under custody, task completion rates, and open dispute counts.
  - Frontend:
    - Screen 25: Admin Dashboard (`/admin`) featuring metric cards, trend charts, system health status, and quick-action navigation.
- **Key Deliverables:**
  - `server/src/modules/admin/admin.service.ts`
  - `server/src/modules/admin/admin.routes.ts`
  - `client/src/pages/admin/AdminDashboardPage.tsx`
- **Verification:** Admin dashboard loads live database metrics; non-admin users attempting access are blocked with 403 Forbidden.

#### Prompt 22: User Moderation, Student ID Verification & Taxonomies (Screens 26 & 27)

- **Objectives:**
  - Backend:
    - User management: `GET /api/v1/admin/users`, `PATCH /api/v1/admin/users/:id/status`.
    - Student verification: `GET /api/v1/admin/verifications`, `PATCH /api/v1/admin/verifications/:id`.
    - Payout processing: `GET /api/v1/admin/payouts`, `PATCH /api/v1/admin/payouts/:id/process`, `PATCH /api/v1/admin/payouts/:id/reject`.
    - Taxonomies & domains: CRUD on `/api/v1/admin/categories`, `/api/v1/admin/skills`, `/api/v1/admin/university-domains`.
    - All actions write immutable audit records to `AdminAction`.
  - Frontend:
    - Screen 26: User Management Page (`/admin/users`) with search, role filters, status badges, student ID verification drawer, and payout approvals tab.
    - Screen 27: Task & Content Moderation Page (`/admin/tasks`) showing reported tasks, keyword flags, and taxonomy/domain management tabs.
- **Key Deliverables:**
  - `client/src/pages/admin/UserManagementPage.tsx`
  - `client/src/pages/admin/TaskManagementPage.tsx`
  - `server/src/modules/admin/audit.service.ts`
- **Verification:** Admin approves student ID document; user profile shows verified badge; action logged in `AdminAction`.

#### Prompt 23: Reports & Dispute Resolution Arbitration Chamber (Screen 28)

- **Objectives:**
  - Backend: Implement dispute creation (`POST /api/v1/disputes`), evidence submission (`POST /api/v1/disputes/:id/evidence`), and administrative arbitration (`POST /api/v1/admin/disputes/:id/arbitrate`).
  - Arbitration executes balanced journal entries for financial split (100% student, 100% provider refund, or split) and transitions task to `PAYMENT_PENDING` $\rightarrow$ `COMPLETED` or `CANCELLED`.
  - Frontend:
    - Screen 28: Reports and Disputes Page (`/admin/disputes`) with split-pane arbitration view: case facts, deliverables, evidence links, chat history, and binding ruling modal.
- **Key Deliverables:**
  - `server/src/modules/disputes/dispute.service.ts`
  - `client/src/pages/admin/DisputesPage.tsx`
- **Verification:** Admin arbitrates dispute with 50/50 split; balanced ledger entries update both wallets; task marks `COMPLETED (ARBITRATED)`.

---

### PHASE 8: BALANCED FINANCIAL LEDGER & COMMUNICATION (PROMPTS 24–26)

#### Prompt 24: Double-Entry Ledger Engine, Webhook Idempotency & Payout Execution

- **Objectives:**
  - Backend: Implement core `LedgerService` enforcing balanced debits and credits ($\sum \text{Debits} = \sum \text{Credits}$) for all financial operations.
  - Implement `PaymentWebhookEvent` logger with HMAC signature verification and idempotency enforcement.
  - Implement payout disbursement engine with state tracking (`REQUESTED` $\rightarrow$ `PROCESSING` $\rightarrow$ `COMPLETED` / `REJECTED`) and reversal entries for failed payouts.
- **Key Deliverables:**
  - `server/src/modules/wallets/ledger.service.ts`
  - `server/src/modules/wallets/payout.controller.ts`
  - `server/src/modules/payments/webhook.controller.ts`
- **Verification:** Unit test verifies that an unbalanced ledger entry throws an exception and rolls back the database transaction.

#### Prompt 25: Direct Messaging & Task-Linked Conversations

- **Objectives:**
  - Backend: Implement modular chat architecture adaptable to Owner Decision 3 (WebSocket server gateway with JWT cookie auth, fallback to REST polling).
  - Implement `/api/v1/conversations` and `/api/v1/messages` endpoints with persistence in PostgreSQL.
  - Frontend: Task-linked chat drawer allowing student and provider to communicate directly on active assignments.
- **Key Deliverables:**
  - `server/src/websocket/chatSocket.ts`
  - `server/src/modules/chat/chat.service.ts`
  - `client/src/components/chat/TaskChatDrawer.tsx`
- **Verification:** Counterparties exchange messages in chat drawer; messages persist in database and display in real time.

#### Prompt 26: Notification Hub & Reputation Review System (Screens 23 & 24)

- **Objectives:**
  - Backend: Implement notification dispatcher creating in-app alerts for all lifecycle events (Application Received, Accepted, Work Submitted, Revision, Payment, Disputes).
  - Implement double-blind review engine (`POST /api/v1/tasks/:id/reviews`) calculating rolling star ratings for profiles; reviews remain sealed until both submit or 14 days elapse; triggers task transition `COMPLETED` $\rightarrow$ `CLOSED`.
  - Frontend:
    - Screen 23: Notifications Page (`/notifications`) with filter tabs, unread indicators, and click-to-navigate action links.
    - Screen 24: Ratings & Reviews Page / Modal (`/tasks/:id/rate`) with star selectors, criteria breakdown, and feedback form.
- **Key Deliverables:**
  - `server/src/modules/notifications/notification.service.ts`
  - `server/src/modules/reviews/review.service.ts`
  - `client/src/pages/shared/NotificationsPage.tsx`
  - `client/src/components/reviews/ReviewModal.tsx`
- **Verification:** Completing a task prompts review dialog; submitting mutual reviews unseals feedback and transitions task to `CLOSED`.

---

### PHASE 9: INTEGRATION, TESTING & DEPLOYMENT (PROMPTS 27–30)

#### Prompt 27: Cross-Role End-to-End Workflow Integration & Edge Case Hardening

- **Objectives:**
  - Execute complete simulated multi-user lifecycle across separate sessions:
    1. Provider posts task.
    2. Student applies.
    3. Provider shortlists and accepts applicant; balance reserved.
    4. Student uploads deliverable.
    5. Provider requests revision.
    6. Student resubmits deliverable.
    7. Provider approves work; balanced ledger payment credited.
    8. Both parties submit reviews; task transitions to `CLOSED`.
    9. Student requests payout.
    10. Admin approves payout.
  - Validate and patch all edge cases (expired deadlines, concurrent applications, network interruptions).
- **Key Deliverables:**
  - Integration test suite: `server/tests/e2e/taskLifecycle.test.ts`
  - Bug fixes and synchronization patches.
- **Verification:** Automated E2E test runs through all 10 steps sequentially without assertion failures.

#### Prompt 28: Security Penetration Testing, Audit & Hardening

- **Objectives:**
  - Security audit and penetration test:
    - Verify protection against Insecure Direct Object References (IDOR).
    - Verify input sanitization against Cross-Site Scripting (XSS) and SQL injection.
    - Verify file upload validator blocks malicious extensions and spoofed MIME types.
    - Verify rate limiting blocks credential stuffing on login endpoint.
    - Verify refresh token reuse triggers immediate family revocation.
- **Key Deliverables:**
  - `server/tests/security/idor.test.ts`
  - `server/tests/security/fileUpload.test.ts`
  - Security remediation patches.
- **Verification:** Security test suite verifies non-owner cannot read another user's private deliverables or mutate assignments.

#### Prompt 29: Performance Optimization, Index Tuning & Production Build

- **Objectives:**
  - Database optimization: Analyze query plans (`EXPLAIN ANALYZE`) for task search, user dashboards, and notification feeds; tune composite indexes.
  - Frontend optimization: Code splitting with `React.lazy`, Vite bundle optimization, asset compression, and memoization of heavy components.
  - Production builds: Validate `npm run build` generates optimized, zero-error bundles for both `/server` and `/client`.
- **Key Deliverables:**
  - Database index migration: `server/prisma/migrations/*_performance_indices/`
  - Vite chunk configuration: `client/vite.config.ts`
- **Verification:** Lighthouse performance score $> 90$; backend API p95 response time $< 100\text{ms}$.

#### Prompt 30: Dockerization, Deployment Automation & Operational Runbook

- **Objectives:**
  - Create production multi-stage `Dockerfile` and `docker-compose.yml` orchestrating PostgreSQL, Node.js backend, and Nginx frontend reverse proxy.
  - Formulate environment variable checklist for production deployment aligned with Owner Decision 5.
  - Draft comprehensive deployment and maintenance runbook (`CAMPUSCONNECT_OPERATIONAL_RUNBOOK.md`) covering database backup strategies, migration procedures, and disaster recovery.
- **Key Deliverables:**
  - `Dockerfile`, `docker-compose.yml`, `nginx.conf`
  - `CAMPUSCONNECT_OPERATIONAL_RUNBOOK.md`
- **Verification:** Running `docker compose up --build` launches complete, functioning application accessible via `http://localhost`.

---

## 3. MASTER DELIVERABLES & PROGRESS TRACKER

| Phase       | Prompt Range    | Primary Focus                                               | Status                                      |
| :---------- | :-------------- | :---------------------------------------------------------- | :------------------------------------------ |
| **Phase 1** | Prompts 1 – 3   | Project Foundation, Architecture & Tooling                  | In Progress (Prompt 1 Complete & Corrected) |
| **Phase 2** | Prompts 4 – 7   | PostgreSQL, Authoritative 29 Models, Seeding & API Core     | Scheduled                                   |
| **Phase 3** | Prompts 8 – 10  | Authentication, RefreshToken Family Rotation & Verification | Scheduled                                   |
| **Phase 4** | Prompts 11 – 13 | Design System, 28-Screen Routing & Shells                   | Scheduled                                   |
| **Phase 5** | Prompts 14 – 17 | Work Seeker Marketplace, Applications & Earnings            | Scheduled                                   |
| **Phase 6** | Prompts 18 – 20 | Provider Wizard, Candidate Pipeline & Settlement            | Scheduled                                   |
| **Phase 7** | Prompts 21 – 23 | Administration, User/Task Moderation & Disputes             | Scheduled                                   |
| **Phase 8** | Prompts 24 – 26 | Balanced Ledger Engine, Messaging & Review Sealing          | Scheduled                                   |
| **Phase 9** | Prompts 27 – 30 | E2E Testing, Security Audit, Optimization & Docker          | Scheduled                                   |

---

_End of Master Implementation Roadmap (Version 1.1.0-PROD). Ready for Prompt 2 Execution._
