# MATRIX CRM — Architecture Overview (PRD v3.2)

## 1. System Architecture

MATRIX CRM is an enterprise AI-powered CRM platform structured as a **pnpm + Turborepo monorepo** with four runtime applications, four shared internal packages, and a centralized database package:

- **Frontend (`apps/web`)**: Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS + `shadcn/ui`-compatible tokens (`#14243A`, `#2563EB`, `#3B82F6`, `#F8FAFC`, `#FFFFFF`, `#0F172A`, `#64748B`, `#E2E8F0`) + Auth.js v5.
- **Backend (`apps/api`)**: NestJS 10 modular monolith exposing REST APIs, authentication/RBAC/organization/invitation modules, `GET /health` dependency probes, and `@nestjs/bullmq` job producers.
- **AI Worker (`apps/ai-worker`)**: BullMQ consumer for `matrix-ai-processing` (concurrency `5`) and `matrix-document-processing` (concurrency `3`) with Google Gemini SDK (`@google/genai`), structured JSON logging, and graceful `SIGINT`/`SIGTERM` shutdown.
- **Background Worker (`apps/background-worker`)**: BullMQ consumer for `matrix-email-delivery` (concurrency `10`) and `matrix-scheduled-tasks` (concurrency `3`) with React Email templates (`@react-email/components` + `@react-email/render`), Resend delivery (`resend`), sender validation, idempotency keys, and graceful shutdown.
- **Data Layer (`database/`)**: PostgreSQL 17 (`pgvector/pgvector:pg17` on localhost port `5433`, `vector` `0.8.3`) with Prisma ORM `6.19.3` and Row-Level Security (`FORCE ROW LEVEL SECURITY`).
- **Queue & Cache**: Redis `7.4.9` (`matrix-redis` on localhost port `6379`) + BullMQ `5.x`.
- **Object Storage**: S3-compatible storage (`matrix-minio` on localhost port `9000` / console `9001`, bucket `matrix-crm-files`).

---

## 2. Application & Package Responsibilities

| Workspace | Package Name | Primary Responsibilities |
| :--- | :--- | :--- |
| `apps/web` | `@matrix-crm/web` | Server-rendered auth-aware navigation (`SiteHeader`), Auth.js v5 session & Google OAuth (`checks: ['pkce', 'state']`), BFF `/api/session/*` proxy routes, auth/onboarding/org-switch/invitation screens, `/health` status page. |
| `apps/api` | `@matrix-crm/api` | `AuthModule` (Argon2id, HS256 JWT + rotating SHA-256 refresh tokens, Google ID token verification, password reset, email verification, Redis auth rate limiting), `OrganizationsModule`, `InvitationsModule`, `RbacModule`, `AuditModule`, `QueuesModule`, `HealthModule`. |
| `apps/ai-worker` | `@matrix-crm/ai-worker` | BullMQ worker consuming `matrix-ai-processing` and `matrix-document-processing` with Zod payload validation (`UnrecoverableError` on malformed payloads) and Gemini client foundation. |
| `apps/background-worker` | `@matrix-crm/background-worker` | BullMQ worker consuming `matrix-email-delivery` and `matrix-scheduled-tasks`, rendering 6 MATRIX CRM React Email templates and sending via Resend. |
| `packages/types` | `@matrix-crm/types` | Shared TypeScript interfaces, queue/job contracts, health check contracts, and RBAC `SYSTEM_ROLE_DEFINITIONS` / `PERMISSION_KEYS`. |
| `packages/validation` | `@matrix-crm/validation` | Shared Zod schemas for environment URLs (`optionalNonSuperuserPostgresUrl`, `redisUrlSchema`, `optionalFromEmail`), auth/org/invitation DTOs, and secret-filtering queue payload validation. |
| `packages/config` | `@matrix-crm/config` | Shared ESLint 9 flat config, Tailwind preset, and TypeScript base config. |
| `packages/ui` | `@matrix-crm/ui` | Shared UI primitives (`Card`, `Badge`, `cn`, `matrixTokens`). |
| `database` | `@matrix-crm/database` | Prisma schema (`Tenant`, `User`, `UserSession`, `PasswordResetToken`, `Role`, `Permission`, `RolePermission`, `Membership`, `Invitation`, `AuditLog`), RLS SQL scripts (`001`, `002`), and `withTenantContext` / `withUserContext` / `withTokenLookupContext` helpers. |

---

## 3. Authentication & Session Flow

1. **Auth.js + Next.js BFF Boundary:** `apps/web` manages browser cookies via Auth.js v5 (`strategy: 'jwt'`, encrypted JWE cookie `authjs.session-token`). Client components receive only non-secret user claims (`id`, `email`, `name`, `image`, `activeTenantId`). Server-side `/api/session/*` BFF routes read `apiAccessToken` from the server-side JWT via `getToken()` and call NestJS with `Authorization: Bearer <token>`.
2. **Google OAuth:** Initiated via CSRF-protected `POST /api/auth/signin/google` with `checks: ['pkce', 'state']`. After callback, Auth.js exchanges Google's verified `id_token` with NestJS `POST /auth/google/exchange`, which verifies the signature/audience (`OAuth2Client.verifyIdToken`) and refuses auto-linking to unverified local accounts.
3. **NestJS Verifiable Sessions:** NestJS issues 15-minute HS256 Access JWTs (`AUTH_SECRET`) and 7-day rotating opaque Refresh Tokens (SHA-256 hashed in `user_sessions`). `JwtAuthGuard` validates both the JWT and live `UserSession` (`revokedAt === null`, `expiresAt > now`) + `User` (`isActive && !deletedAt`) in PostgreSQL.
4. **Logout & Revocation:** `POST /api/session/logout` invokes NestJS `POST /auth/logout` (setting `user_sessions.revoked_at`, recording `auth.logout` in `audit_logs`), calls Auth.js `signOut({ redirect: false })`, and deletes session cookies. Refresh token reuse revokes all active sessions for the user.

---

## 4. Database Roles & Multi-Tenant Security (RLS)

1. **Dedicated Least-Privilege Roles (No `postgres` Superuser in App):**
   - `matrix_crm_app`: Runtime role (`NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS`) used by `DATABASE_URL` in `apps/api`, `apps/ai-worker`, and `apps/background-worker`. Append-only on `audit_logs` (`UPDATE`/`DELETE`/`TRUNCATE` revoked) and read-only on `permissions`.
   - `matrix_crm_migrator`: Non-superuser owner of `matrix_crm` database and all schema objects (`DIRECT_URL`), used for schema migrations and DDL.
2. **PostgreSQL Row-Level Security:** `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY` are enforced on `tenants`, `roles`, `role_permissions`, `memberships`, `invitations`, `audit_logs`, `user_sessions`, and `password_reset_tokens`.
3. **Transaction-Local Context:** `withTenantContext(prisma, tenantId, fn, actorUserId?)`, `withUserContext(prisma, userId, fn)`, and `withTokenLookupContext(...)` set PostgreSQL transaction-local GUCs via `SELECT set_config(..., true)` inside `$transaction`—failing closed (`0` rows / `42501`) when unset and preventing pool leakage.
4. **RBAC Enforcement:** `TenantContextGuard` resolves `activeTenantId` strictly from the verified DB session (never browser headers) and loads `Role` + `Permission` grants inside `withTenantContext`, enforced by `PermissionsGuard` and `@RequirePermissions(...)`.

---

## 5. Queue Architecture (Redis + BullMQ)

| Queue Name | Producer | Consumer | Concurrency |
| :--- | :--- | :--- | :--- |
| `matrix-ai-processing` | `apps/api` (`QueueSubmissionService`) | `apps/ai-worker` | `5` |
| `matrix-document-processing` | `apps/api` (`QueueSubmissionService`) | `apps/ai-worker` | `3` |
| `matrix-email-delivery` | `apps/api` (`QueueSubmissionService`) | `apps/background-worker` | `10` |
| `matrix-scheduled-tasks` | `apps/api` (`QueueSubmissionService`) | `apps/background-worker` | `3` |

- Default retry policy: `attempts: 3`, exponential backoff (`1000ms`), `removeOnComplete` (`count: 500`, `age: 86400`), `removeOnFail` (`count: 1000`, `age: 604800`).
- Payloads are validated by Zod (`validateQueuePayload`), reject sensitive credential keys (`password`, `secret`, `apiKey`, `accessToken`, etc.), propagate `tenantId` + `correlationId`, and use tenant-scoped BullMQ-safe idempotency IDs (`${tenantId ?? 'system'}__${idempotencyKey}`).

---

## 6. Environment & Health Verification

- Startup Zod validation (`src/config/env.ts`) enforces valid `postgresql://` non-superuser URLs, `redis://`/`rediss://` URLs, and production credential requirements across all apps.
- `apps/web/.env.local` contains no database or external provider secrets beyond Auth.js OAuth config (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`, `AUTH_URL`) and `NEXT_PUBLIC_API_URL`.
- `GET /health` on `apps/api` checks PostgreSQL + `pgvector`, Redis `PING`, S3/MinIO bucket access, and BullMQ worker queue readiness without exposing internal credentials or connection strings.

---

## 7. Local Development Commands

```bash
# Install dependencies (pnpm 10.33.0, Node 20.19.4)
pnpm install

# Run all applications in development mode
pnpm dev

# Individual application startup
pnpm --filter @matrix-crm/web dev
pnpm --filter @matrix-crm/api dev
pnpm --filter @matrix-crm/ai-worker dev
pnpm --filter @matrix-crm/background-worker dev

# Quality & Verification
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```
