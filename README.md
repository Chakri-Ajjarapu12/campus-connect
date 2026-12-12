# CampusConnect — Student Task Marketplace

A dynamic, production-oriented student task marketplace web application connecting students seeking micro-task earnings with campus individuals, faculty, departments, clubs, and local businesses.

---

## 1. Project Overview & Architecture Reference

CampusConnect is built as an enterprise monorepo adhering strictly to the architecture baseline established in the master specification documents:

- **Master Technical Specification:** [CAMPUSCONNECT_MASTER_SPEC.md](./CAMPUSCONNECT_MASTER_SPEC.md) (v1.1.0-PROD)
- **30-Prompt Implementation Roadmap:** [CAMPUSCONNECT_IMPLEMENTATION_ROADMAP.md](./CAMPUSCONNECT_IMPLEMENTATION_ROADMAP.md) (v1.1.0-PROD)

### Key Architectural Pillars

- **Strict Role-Based Access Control (RBAC):** Work Seeker, Task Provider, and Administrator roles with server-side enforcement.
- **Deterministic 11-Status Task Lifecycle:** `DRAFT` $\rightarrow$ `OPEN` $\rightarrow$ `ASSIGNED` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `UNDER_REVIEW` $\rightarrow$ `REVISION_REQUESTED` $\rightarrow$ `PAYMENT_PENDING` $\rightarrow$ `COMPLETED` $\rightarrow$ `CLOSED` (with `DISPUTED` and `CANCELLED` branches).
- **Proper Double-Entry Financial Accounting:** Immutable ledger tracking Chart of Accounts (`LedgerAccount`), financial event headers (`JournalEntry`), and balanced debit/credit lines (`LedgerEntry`).
- **Separated Student Verification:** Non-universal `.edu` institutional domain matching via `UniversityDomain` allowlist decoupled from Student ID document verification.
- **Zero Static Hardcoding:** All task listings, applicant statuses, user profiles, ledger balances, and notifications are dynamically queried from PostgreSQL.

---

## 2. Technology Stack

### Frontend (`apps/web`)

- **Framework:** React 18 with TypeScript (Strict Mode)
- **Bundler & Dev Server:** Vite 6
- **Routing:** React Router v6
- **Styling & Design System:** Tailwind CSS with signature Blue and White palette (Slate 900 `#0F172A`, Blue 800 `#1E40AF`, Blue 600 `#2563EB`, Sky 400 `#38BDF8`, Blue 50 `#F0F7FF`)
- **Icons:** Lucide React

### Backend (`apps/api`)

- **Runtime:** Node.js (v20+ LTS / v22)
- **Framework:** Express.js with TypeScript
- **Architecture:** Layered REST API (Routes $\rightarrow$ Controllers $\rightarrow$ Services $\rightarrow$ Repositories / Prisma)
- **Security:** Helmet, CORS, Rate Limiting, Zod Request Validation
- **Logging:** Structured JSON request logging with `x-request-id` correlation tracking

### Database & Persistence

- **Database Engine:** PostgreSQL 15+
- **ORM & Migrations:** Prisma ORM with versioned SQL migrations
- **Authoritative Models:** 30 normalized relational entities defined in Master Spec

### Monorepo & Development Tooling

- **Workspaces:** NPM Workspaces
- **Quality & Format:** ESLint, Prettier, TypeScript Strict Mode
- **Testing:** Vitest, React Testing Library, Supertest, JSDOM

---

## 3. Project Directory Structure

```
CampusConnect/
├── apps/
│   ├── web/                     # Frontend React SPA
│   │   ├── public/              # Static assets
│   │   ├── src/
│   │   │   ├── components/      # UI component library & common layouts
│   │   │   │   └── common/      # Header, Footer, navigation
│   │   │   ├── pages/           # Application screens (HomePage shell)
│   │   │   ├── routes/          # React Router route definitions
│   │   │   ├── styles/          # Tailwind globals and font imports
│   │   │   ├── test/            # Test setup and utilities
│   │   │   ├── App.tsx          # Root application container
│   │   │   └── main.tsx         # React DOM entry point
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── tailwind.config.js   # CampusConnect Blue & White design tokens
│   │   ├── tsconfig.json
│   │   └── vite.config.ts       # Vite proxy & path aliases (@/*)
│   │
│   └── api/                     # Backend Express REST API
│       ├── prisma/
│       │   └── schema.prisma    # Prisma schema definition
│       ├── src/
│       │   ├── config/          # Zod environment variable validation
│       │   ├── middleware/      # Error handling, request logging, security
│       │   ├── routes/          # API v1 routes (health probe)
│       │   ├── utils/           # Standardized API response serializer & AppError
│       │   ├── app.ts           # Express application factory
│       │   └── server.ts        # Server entry point & graceful shutdown
│       ├── tests/               # Vitest & Supertest automated test suite
│       ├── package.json
│       └── tsconfig.json
│
├── packages/
│   └── shared/                  # Shared TypeScript types & contracts
│       ├── src/
│       │   ├── constants/       # System config defaults
│       │   ├── contracts/       # ApiResponse & HealthCheck contracts
│       │   ├── enums/           # UserRole, TaskStatus, ApplicationStatus
│       │   └── index.ts         # Central package export
│       ├── package.json
│       └── tsconfig.json
│
├── docs/                        # Architectural documentation
├── scripts/                     # Operational automation scripts
├── .env.example                 # Root environment template
├── .eslintrc.cjs                # ESLint configuration
├── .gitignore                   # Version control ignore rules
├── .prettierrc                  # Prettier code formatting rules
├── docker-compose.yml           # Local PostgreSQL 15 container definition
├── package.json                 # Monorepo root configuration & scripts
├── README.md                    # Project runbook & documentation
├── CAMPUSCONNECT_MASTER_SPEC.md # Authoritative Master Technical Specification
└── CAMPUSCONNECT_IMPLEMENTATION_ROADMAP.md # Authoritative 30-Prompt Roadmap
```

---

## 4. Prerequisites

Before running the application, ensure the following software is installed:

- **Node.js:** v20.0.0 or higher (Tested on Node v22.22.3)
- **NPM:** v10.0.0 or higher
- **PostgreSQL:** Local PostgreSQL 15+ installation OR Docker / Docker Desktop

---

## 5. Installation & Environment Setup

### Step 1: Clone Repository & Install Dependencies

From the repository root:

```bash
npm install
```

### Step 2: Configure Environment Variables

Copy the environment template files:

```bash
# Root template
cp .env.example .env

# Backend API template
cp apps/api/.env.example apps/api/.env

# Frontend Web template
cp apps/web/.env.example apps/web/.env
```

Review and adjust `apps/api/.env` if your local PostgreSQL credentials differ from the defaults.

---

## 6. PostgreSQL Setup

### Option A: Local Docker Compose (Recommended)

Start a self-contained PostgreSQL 15 container in the background:

```bash
npm run db:up
```

To stop the container:

```bash
npm run db:down
```

### Option B: Native PostgreSQL Installation

1. Start your local PostgreSQL service.
2. Create the development database:
   ```sql
   CREATE USER campusconnect WITH PASSWORD 'campusconnect_secret';
   CREATE DATABASE campusconnect_db OWNER campusconnect;
   ```
3. Update `DATABASE_URL` in `apps/api/.env`:
   ```env
   DATABASE_URL="postgresql://campusconnect:campusconnect_secret@localhost:5432/campusconnect_db?schema=public"
   ```

---

## 7. Starting the Development Environment

### Start Both Frontend & Backend Concurrently

From the project root:

```bash
npm run dev
```

This launches:

- **Frontend SPA:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000/api/v1](http://localhost:5000/api/v1)
- **Health Check Probe:** [http://localhost:5000/api/v1/health](http://localhost:5000/api/v1/health)

### Start Workspaces Independently

```bash
# Start backend API only
npm run dev:api

# Start frontend web client only
npm run dev:web
```

---

## 8. Verification & Testing

### Run All Automated Tests

Executes Vitest unit and integration suites across backend and frontend workspaces:

```bash
npm run test
```

### Run Tests by Workspace

```bash
# Backend tests (health probe, error handling, env validation)
npm run test:api

# Frontend tests (application shell rendering, branding)
npm run test:web
```

### Code Quality & Formatting

```bash
# Run ESLint across all TypeScript source files
npm run lint

# Check code formatting with Prettier
npm run format:check

# Auto-format all source files
npm run format
```

---

## 9. Production Build

Build all packages and applications in dependency order (`packages/shared` $\rightarrow$ `apps/api` $\rightarrow$ `apps/web`):

```bash
npm run build
```

Individual build commands:

```bash
npm run build:shared
npm run build:api
npm run build:web
```

---

## 10. Troubleshooting

| Issue                                              | Cause                                                                | Resolution                                                                                            |
| :------------------------------------------------- | :------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| **Port 5000 or 5173 already in use**               | Another local process is occupying the development port.             | Modify `API_PORT` in `apps/api/.env` or kill the conflicting process (`npx kill-port 5000`).          |
| **Prisma cannot connect to database**              | PostgreSQL is not running or credentials in `DATABASE_URL` mismatch. | Run `npm run db:up` or verify PostgreSQL connection with `psql -U campusconnect -d campusconnect_db`. |
| **CORS Error in Browser**                          | Frontend origin does not match `CORS_ORIGIN` in backend config.      | Ensure `CORS_ORIGIN=http://localhost:5173` is present in `apps/api/.env`.                             |
| **TypeScript Cannot Find `@campusconnect/shared`** | Shared package was not compiled before consuming app build.          | Run `npm run build:shared` to generate declaration files in `packages/shared/dist`.                   |

---

_Maintained under the CampusConnect Engineering Standards. Refer to [CAMPUSCONNECT_IMPLEMENTATION_ROADMAP.md](./CAMPUSCONNECT_IMPLEMENTATION_ROADMAP.md) for upcoming phases._
#   c a m p u s - c o n n e c t  
 