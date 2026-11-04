# CampusConnect — Backend Layered Architecture & Service Contracts

## 1. Overview

The CampusConnect backend is implemented with **Node.js, Express, TypeScript, PostgreSQL, and Prisma ORM**.
This document defines the architectural guidelines, middleware execution order, response formats, error handling strategy, service contracts, and development practices established in Prompt 6.

---

## 2. Directory Structure

The backend source code is organized within `apps/api/src/`:

```
apps/api/src/
├── config/
│   ├── env.ts                   # Centralized environment parsing & validation (Zod)
│   └── db.ts                    # Reusable PrismaClient instance
├── errors/
│   ├── AppError.ts              # Operational error hierarchy (NotFoundError, ValidationError, etc.)
│   └── index.ts                 # Centralized error export
├── types/
│   ├── express.d.ts             # Express.Request augmentation (id, startTime)
│   └── index.ts                 # Shared backend types
├── utils/
│   ├── apiResponse.ts           # Standardized response envelopes (sendSuccess, sendCreated, sendError)
│   ├── logger.ts                # Structured JSON logging & sensitive data redaction
│   ├── errors.ts                # Backward-compatibility alias to errors/
│   └── index.ts                 # Utility exports
├── middleware/
│   ├── requestId.ts             # Correlation ID generation & validation policy
│   ├── security.ts              # Helmet headers & environment-aware CORS
│   ├── rateLimiter.ts           # express-rate-limit configuration
│   ├── requestLogger.ts         # Structured HTTP request logging with duration
│   ├── validateRequest.ts       # Zod schema validation for body, query, and params
│   ├── errorHandler.ts          # Centralized error handling
│   └── index.ts                 # Middleware exports
├── repositories/
│   ├── contracts/               # Database access abstraction interfaces
│   │   ├── IBaseRepository.ts
│   │   ├── IUserRepository.ts
│   │   ├── ITaskRepository.ts
│   │   ├── IApplicationRepository.ts
│   │   ├── IAssignmentRepository.ts
│   │   ├── ISubmissionRepository.ts
│   │   ├── IEscrowRepository.ts
│   │   ├── IHealthRepository.ts
│   │   └── index.ts
│   ├── implementations/
│   │   └── PrismaHealthRepository.ts # Database health probe implementation
│   └── index.ts
├── services/
│   ├── contracts/               # Business operation interfaces and DTOs
│   │   ├── IHealthService.ts
│   │   ├── IUserService.ts
│   │   ├── ITaskService.ts
│   │   ├── IApplicationService.ts
│   │   ├── IAssignmentService.ts
│   │   ├── ISubmissionService.ts
│   │   ├── INotificationService.ts
│   │   ├── IReviewService.ts
│   │   ├── IWalletService.ts
│   │   ├── IPayoutService.ts
│   │   ├── IDisputeService.ts
│   │   └── index.ts
│   ├── implementations/
│   │   └── HealthService.ts     # Health and readiness probe service
│   └── index.ts
├── controllers/
│   ├── health.controller.ts     # Health and readiness HTTP handlers
│   └── index.ts
├── routes/
│   ├── v1/
│   │   ├── health.routes.ts     # /health and /ready route definitions
│   │   └── index.ts             # Version 1 route aggregator
│   ├── health.routes.ts         # Backward-compatibility alias
│   └── index.ts                 # Top-level API router (/api/v1)
├── app.ts                       # Express application composition & middleware pipeline
└── server.ts                    # HTTP server startup, port binding, and graceful shutdown
```

---

## 3. Layer Responsibilities & Architectural Rules

1. **Routes (`routes/`):**
   - Responsible strictly for URL path mapping, middleware attachment, and controller dispatch.
   - **Rule:** Routes must contain no business logic or database queries.

2. **Controllers (`controllers/`):**
   - Extract parameters from HTTP requests (`req.params`, `req.query`, `req.body`).
   - Call appropriate service contract methods.
   - Format and return standardized responses using `sendSuccess`, `sendCreated`, or `sendPaginated`.
   - **Rule:** Controllers must contain no direct database queries or raw SQL/Prisma calls.

3. **Services (`services/`):**
   - Encapsulate domain rules, state transitions, validation, and multi-repository transactions.
   - Rely on dependency injection (`repositories`).
   - **Rule:** Services must never depend on Express `Request` or `Response` objects.

4. **Repositories (`repositories/`):**
   - Abstract database operations (Prisma queries).
   - Convert database entities into domain models.
   - Provide clean boundaries for mocking during unit testing.
   - **Rule:** HTTP details, cookies, and headers must not enter repositories.

---

## 4. Middleware Execution Pipeline

Every incoming request passes through the middleware stack in strict order:

```mermaid
flowchart TD
    Req["Incoming HTTP Request"] --> M1["1. requestId (Extract or generate UUIDv4)"]
    M1 --> M2["2. createSecurityHeaders (Helmet headers)"]
    M2 --> M3["3. createCorsMiddleware (Environment-aware CORS)"]
    M3 --> M4["4. apiRateLimiter (express-rate-limit)"]
    M4 --> M5["5. requestLogger (Latency & structured logging)"]
    M5 --> M6["6. Body Parsers (express.json, express.urlencoded)"]
    M6 --> R1["7. Operational Probes (/health, /ready)"]
    R1 --> R2["8. Versioned API Routes (/api/v1/...)"]
    R2 --> M7["9. 404 Catch-All (NotFoundError)"]
    M7 --> M8["10. errorHandler (Centralized exception converter)"]
    M8 --> Res["Standardized HTTP Response"]
```

### Detailed Middleware Behavior:

- **`requestId`:** Validates client `x-request-id` header against `/^[a-zA-Z0-9_-]{1,64}$/`. If absent or invalid, generates a secure UUIDv4 via `crypto.randomUUID()`. Attaches to `req.id` and sets `res.setHeader('x-request-id', id)`.
- **`security`:** Configures Helmet Content-Security-Policy (in production) and strict CORS policies. Allows empty origins (curl, mobile, test harnesses) and whitelisted origins; blocks untrusted origins with 403 `CORS_FORBIDDEN`.
- **`rateLimiter`:** Standard draft-6 and legacy headers enabled. In test environment, automatically skips limits to prevent test interference.
- **`requestLogger`:** Measures request duration. Uses `redactSensitiveData` to scrub passwords, tokens, API keys, and authorization headers from logs.
- **`validateRequest`:** Express middleware generator accepting `{ body?, query?, params? }` Zod schemas. Collects all validation issues into standardized `details` arrays.
- **`errorHandler`:** Converts `AppError`, `ZodError`, `SyntaxError` (malformed JSON), CORS rejections, and unhandled errors into standardized envelopes. Stack traces and database credentials are never exposed in production.

---

## 5. Standardized API Envelopes

### Success Envelope

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {},
  "error": null,
  "meta": {
    "requestId": "9c836a94-432d-4c31-9a74-9eb54ca18a1a",
    "timestamp": "2026-11-04T06:25:31.867Z"
  }
}
```

### Paginated Success Envelope

```json
{
  "success": true,
  "message": "Records retrieved successfully",
  "data": [ ... ],
  "error": null,
  "meta": {
    "requestId": "9c836a94-432d-4c31-9a74-9eb54ca18a1a",
    "timestamp": "2026-11-04T06:25:31.867Z",
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Error Envelope

```json
{
  "success": false,
  "message": "Input validation failed",
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Input validation failed",
    "details": [
      {
        "field": "body.email",
        "message": "Invalid institutional email address"
      }
    ]
  },
  "meta": {
    "requestId": "9c836a94-432d-4c31-9a74-9eb54ca18a1a",
    "timestamp": "2026-11-04T06:25:31.867Z"
  }
}
```

---

## 6. Health vs. Readiness Endpoints

CampusConnect differentiates between liveness/health and dependency readiness:

| Endpoint              | Path                                 | Purpose                                                                                                     | Database Required? | Status Codes                                                           |
| --------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------- | ------------------ | ---------------------------------------------------------------------- |
| **Liveness / Health** | `GET /health` & `GET /api/v1/health` | Verifies the Node.js process is responsive and running. Used by orchestrators for process restarts.         | **No**             | `200 OK`                                                               |
| **Readiness Probe**   | `GET /ready` & `GET /api/v1/ready`   | Verifies whether the process and its external dependencies (PostgreSQL) are operational to receive traffic. | **Yes**            | `200 OK` (connected)<br>`503 Service Unavailable` (disconnected/error) |

Both endpoints return structured JSON without disclosing database connection strings or secret credentials.

---

## 7. Prisma Client Lifecycle & Graceful Shutdown

1. **Singleton Client (`src/config/db.ts`):**
   - Reuses a single `PrismaClient` instance across the application lifecycle.
   - In non-production, attaches to `globalThis` to prevent connection leaks during hot reloading.
2. **Graceful Shutdown (`src/server.ts`):**
   - Intercepts `SIGTERM` and `SIGINT`.
   - Stops accepting new HTTP connections via `server.close()`.
   - Disconnects database cleanly via `await prisma.$disconnect()`.
   - Enforces a 10-second safety timeout before forced termination.
3. **Database Error Safety:**
   - All database queries are isolated behind repository interfaces (`IHealthRepository`, etc.).
   - Database errors, connection drops, or authentication errors are caught and converted into operational error responses.
   - Database connection strings, credentials, and raw SQL error messages are never exposed in API payloads or client responses.

---

## 8. Service & Repository Contracts

Contracts are defined in `services/contracts/` and `repositories/contracts/` to establish strict TypeScript type guarantees for upcoming implementation phases:

- `IUserService`: User registration, profile retrieval/updates, institutional verification, account deactivation.
- `ITaskService`: Task creation, status state machine transitions (`OPEN`, `ASSIGNED`, `SUBMITTED`, etc.), task listings with filters and pagination.
- `IApplicationService`: Worker applications, shortlist, withdrawal, rejections.
- `IAssignmentService`: Work assignment, price agreement, active status tracking.
- `ISubmissionService`: Work evidence submissions, revision requests, approvals.
- `INotificationService`: Push/in-app notifications dispatch and read-state management.
- `IReviewService`: Bidirectional rating submissions (1–5) and reputation stats.
- `IWalletService`: Escrow locking, fund release, refunds, double-entry ledger transactions.
- `IPayoutService`: Cashout disbursement requests and gateway coordination.
- `IDisputeService`: Dispute opening, evidence submission, administrative settlement.

---

## 9. How to Add a Future API Module

To introduce a new feature module (e.g. `auth` in Prompt 8):

1. **Define Service Contract:** Create `services/contracts/IAuthService.ts`.
2. **Define Repository Contract:** Create `repositories/contracts/IAuthRepository.ts` if specialized queries are needed.
3. **Implement Repository:** Create `repositories/implementations/PrismaAuthRepository.ts`.
4. **Implement Service:** Create `services/implementations/AuthService.ts` implementing `IAuthService`.
5. **Implement Controller:** Create `controllers/auth.controller.ts` utilizing `sendSuccess` and `AppError` subclasses.
6. **Define Zod Validation Schemas:** In `controllers/schemas/auth.schemas.ts`.
7. **Create Routes:** Create `routes/v1/auth.routes.ts` with `validateRequest(...)` middleware.
8. **Mount in Aggregator:** Mount `router.use('/auth', authRoutes)` inside `routes/v1/index.ts`.

---

## 10. Running Backend Tests

Run all backend tests with Vitest:

```bash
# Run backend test suite
npm run test:api

# Run full monorepo test suite (API + Web)
npm run test

# Run type check and lint
npm run lint
npm run build
```

---

## 11. Authentication, Sessions and User Accounts (Prompt 8)

The authentication system implements token-based authentication with refresh token rotation and role-based access control:

### 11.1 Security Model & Token Lifecycle

- **Access Token:** Short-lived (15 minutes) RS/HS256 JWT containing `id`, `email`, `activeRole`, and `roles`. Kept purely in memory on client applications; never written to `localStorage`.
- **Refresh Token:** Cryptographically secure 7-day token stored in an HTTP-only, `SameSite=lax`, path-restricted (`/api/v1/auth`) cookie.
- **Refresh Token Rotation & Reuse Detection:** Each refresh token belongs to a token family (`familyId`) identified by a unique JWT ID (`jti`). When a refresh token is exchanged, it is immediately revoked and a new child token is generated. If a revoked token is replayed, the entire token family is immediately invalidated to neutralize stolen sessions.
- **Password Hashing:** Passwords are salted and hashed using bcrypt (12 rounds) before storage. Plain-text passwords are never persisted or logged.
- **Anti-Enumeration Protection:** Forgot-password and login failure endpoints return generic, safe responses that prevent attackers from discovering registered email addresses.
- **Email Verification & Reset Tokens:** Tokens are generated as 32-byte cryptographically secure random values and stored as SHA-256 hashes in the database with strict expiration windows (24h for verification, 1h for reset).
- **Development Email Service:** Institutional verification and password recovery links are routed through `DevelopmentEmailAdapter` which outputs full activation URLs to application logs without making false claims of third-party external delivery.

### 11.2 Auth API Endpoints (`/api/v1/auth`)

| Endpoint               | Method | Middleware                                              | Description                                                                                                |
| ---------------------- | ------ | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/register`            | `POST` | `authRateLimiter`, `validate(registerSchema)`           | Registers a new user (`WORK_SEEKER` or `TASK_PROVIDER`), generates verification token, sets refresh cookie |
| `/login`               | `POST` | `authRateLimiter`, `validate(loginSchema)`              | Authenticates credentials, verifies account status (`ACTIVE`), issues access token and refresh cookie      |
| `/logout`              | `POST` | None                                                    | Revokes active refresh token and clears cookie                                                             |
| `/refresh`             | `POST` | None                                                    | Validates refresh cookie/body, rotates token with reuse detection, issues fresh tokens                     |
| `/me`                  | `GET`  | `requireAuth`                                           | Retrieves authenticated user profile and roles                                                             |
| `/verify-email`        | `POST` | `validate(verifyEmailSchema)`                           | Validates single-use token and activates account                                                           |
| `/resend-verification` | `POST` | `authRateLimiter`, `validate(resendVerificationSchema)` | Dispatches fresh email verification link                                                                   |
| `/forgot-password`     | `POST` | `authRateLimiter`, `validate(forgotPasswordSchema)`     | Dispatches password reset token with anti-enumeration response                                             |
| `/reset-password`      | `POST` | `validate(resetPasswordSchema)`                         | Validates token, hashes new password, revokes all active sessions                                          |
| `/select-role`         | `POST` | `requireAuth`, `validate(selectRoleSchema)`             | Switches active workspace role between `WORK_SEEKER` and `TASK_PROVIDER`                                   |
