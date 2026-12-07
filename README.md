# MATRIX CRM

Enterprise AI-powered CRM platform built as a `pnpm` + Turborepo monorepo following **MATRIX CRM PRD v3.2**.

## Architecture

- `apps/web` — Next.js + TypeScript + Tailwind CSS + shadcn/ui + Auth.js (Google OAuth)
- `apps/api` — NestJS modular monolith + Prisma + BullMQ producers + Resend
- `apps/ai-worker` — Google Gemini API + document processing + `pgvector` embeddings
- `apps/background-worker` — Redis + BullMQ scheduled/async jobs + React Email + S3/MinIO
- `packages/ui` — Shared UI components
- `packages/types` — Shared TypeScript domain and DTO types
- `packages/validation` — Shared Zod validation schemas
- `packages/config` — Shared ESLint, TypeScript, and Tailwind configurations
- `database/` — PostgreSQL 17 + Prisma schema, migrations, and Row-Level Security (RLS) SQL
- `infrastructure/` — Docker Compose and local service configurations
- `docs/architecture/` — System architecture and design documentation

## Prerequisites

- **Node.js**: `20.19.4`
- **pnpm**: `10.33.0`
- **Docker**: `29.x` (PostgreSQL 17 + `pgvector`, Redis 7, MinIO/S3)

## Environment Setup

See [ENV_SETUP.md](./ENV_SETUP.md) for full instructions on configuring `.env` / `.env.local` files and obtaining required credentials.

## Workspace Scripts

```bash
pnpm dev          # Run all apps in development mode via Turborepo
pnpm build        # Build all workspaces
pnpm lint         # Lint all workspaces
pnpm typecheck    # Type-check all workspaces
pnpm test         # Run test suites
pnpm format:check # Verify Prettier formatting
```
