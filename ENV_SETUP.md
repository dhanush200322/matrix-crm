# MATRIX CRM — Environment Configuration Guide

This document describes all environment variables, validation rules, and setup instructions for **MATRIX CRM** (PRD v3.2).

---

## 1. Environment Files Overview

| Application | Template (Committed) | Local File (Gitignored) | Validation Module |
| :--- | :--- | :--- | :--- |
| `apps/web` (Next.js) | `apps/web/.env.example` | `apps/web/.env.local` | `apps/web/src/config/env.ts` |
| `apps/api` (NestJS) | `apps/api/.env.example` | `apps/api/.env` | `apps/api/src/config/env.ts` |
| `apps/ai-worker` (Gemini AI) | `apps/ai-worker/.env.example` | `apps/ai-worker/.env` | `apps/ai-worker/src/config/env.ts` |
| `apps/background-worker` (BullMQ) | `apps/background-worker/.env.example` | `apps/background-worker/.env` | `apps/background-worker/src/config/env.ts` |

> **Security Rule:** Never commit `.env`, `.env.local`, or any file containing real secrets. Only `.env.example` files with blank secret placeholders are tracked in Git.

---

## 2. Environment Variables Reference

### Application
- `NODE_ENV`: Runtime environment (`development`, `test`, or `production`). Default: `development`.
- `API_PORT`: Port for the NestJS API server. Default: `4000`.
- `WEB_URL`: Public URL of the Next.js frontend. Default: `http://localhost:3000`.
- `NEXT_PUBLIC_API_URL`: Public API base URL exposed to the browser in `apps/web`. Default: `http://localhost:4000`. Never use `NEXT_PUBLIC_` for private credentials.

### Database (PostgreSQL + Prisma + pgvector)
- `DATABASE_URL`: Pooled PostgreSQL connection string (used by Prisma Client).
- `DIRECT_URL`: Direct PostgreSQL connection string (used by Prisma Migrations).
- `DATABASE_POOL_SIZE`: Maximum database connection pool size. Default: `10`.

### Redis & Queues
- `REDIS_URL`: Redis connection URL for BullMQ queues and caching. Default: `redis://localhost:6379`.

### Gemini AI (`apps/ai-worker`)
- `GEMINI_API_KEY`: **Manual credential.** API key for Google Gemini.
- `GEMINI_MODEL`: Gemini model identifier. Default: `gemini-2.5-flash`.
- `GEMINI_MAX_OUTPUT_TOKENS`: Maximum output tokens per generation. Default: `8192`.
- `GEMINI_TEMPERATURE`: Sampling temperature (`0` to `2`). Default: `0.2`.

### Google Authentication (`apps/web`, `apps/api`)
- `GOOGLE_CLIENT_ID`: **Manual credential.** OAuth 2.0 Client ID from Google Cloud Console.
- `GOOGLE_CLIENT_SECRET`: **Manual credential.** OAuth 2.0 Client Secret from Google Cloud Console.
- `AUTH_SECRET`: **Manual credential.** Cryptographic secret used to sign session tokens (generate with `openssl rand -base64 32`).
- `AUTH_URL`: Canonical URL of the authentication callback host. Default: `http://localhost:3000`.

### Resend Email (`apps/api`, `apps/background-worker`)
- `RESEND_API_KEY`: **Manual credential.** API key from Resend.
- `RESEND_FROM_EMAIL`: Verified sender email address (e.g., `noreply@yourdomain.com`).
- `RESEND_WEBHOOK_SECRET`: **Manual credential.** Signing secret for verifying Resend webhook payloads.

### Object Storage (S3 / MinIO)
- `S3_ENDPOINT`: S3-compatible endpoint URL. Default for local MinIO: `http://localhost:9000`.
- `S3_REGION`: Storage region. Default: `us-east-1`.
- `S3_ACCESS_KEY`: **Manual credential.** Access key ID (or MinIO root user).
- `S3_SECRET_KEY`: **Manual credential.** Secret access key (or MinIO root password).
- `S3_BUCKET`: Target bucket name. Default: `matrix-crm`.

### Security & Application Settings (`apps/api`)
- `CORS_ORIGINS`: Comma-separated list of allowed CORS origins. Default: `http://localhost:3000`.
- `RATE_LIMIT_TTL`: Rate-limiting window in seconds. Default: `60`.
- `RATE_LIMIT_MAX`: Maximum requests per window per IP. Default: `100`.
- `LOG_LEVEL`: Logging verbosity (`fatal`, `error`, `warn`, `info`, `debug`, `trace`). Default: `debug`.

---

## 3. Obtaining Manual Credentials

### Gemini API (`GEMINI_API_KEY`)
1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Sign in with your Google account and click **Get API key**.
3. Create a key in a new or existing Google Cloud project.
4. Copy the key into `apps/ai-worker/.env` as `GEMINI_API_KEY`.

### Google OAuth (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`)
1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Navigate to **APIs & Services > Credentials**.
3. Configure the **OAuth consent screen** (External or Internal).
4. Click **Create Credentials > OAuth client ID** and choose **Web application**.
5. Add Authorized JavaScript origins: `http://localhost:3000`.
6. Add Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`.
7. Copy the **Client ID** and **Client Secret** into `apps/web/.env.local` and `apps/api/.env`.
8. Generate `AUTH_SECRET` locally:
   ```bash
   openssl rand -base64 32
   ```

### Resend (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RESEND_WEBHOOK_SECRET`)
1. Sign in to [Resend](https://resend.com/).
2. Go to **API Keys > Create API Key** and copy it to `RESEND_API_KEY`.
3. Under **Domains**, add and verify your sending domain, then set `RESEND_FROM_EMAIL`.
4. Under **Webhooks**, create an endpoint and copy the signing secret to `RESEND_WEBHOOK_SECRET`.

---

## 4. Local Infrastructure Setup (PostgreSQL, Redis, MinIO)

1. **PostgreSQL + pgvector**:
   - Run PostgreSQL 16+ with the `pgvector` extension enabled (e.g., via `infrastructure/docker-compose.yml`).
   - Set `DATABASE_URL` and `DIRECT_URL` in `apps/api/.env`, `apps/ai-worker/.env`, and `apps/background-worker/.env`.
   - Example format: `postgresql://<user>:<password>@localhost:5432/matrix_crm?schema=public`
2. **Redis**:
   - Start Redis 7+ locally on port `6379`.
   - `REDIS_URL=redis://localhost:6379` is preconfigured in `.env.example`.
3. **MinIO (Local S3)**:
   - Start MinIO on port `9000` (API) and `9001` (Console).
   - Create the `matrix-crm` bucket.
   - Set `S3_ACCESS_KEY` and `S3_SECRET_KEY` in your local `.env` files.

---

## 5. Local Development & Validation Behavior

- Each app validates its environment variables at startup using **Zod** (`src/config/env.ts`).
- In `development` and `test` modes, optional external provider credentials (`GEMINI_API_KEY`, `RESEND_API_KEY`, `GOOGLE_CLIENT_ID`, etc.) are not required at boot so you can develop other modules before enabling those integrations.
- In `production` mode, all required credentials are strictly enforced at startup and will throw a clear error listing the missing variable names (without printing any secret values).

---

## 6. Production Secrets Management

- Never store production secrets in `.env` files on the server or in Git.
- Inject production environment variables via your hosting platform's secret manager (e.g., Vercel Environment Variables, AWS Secrets Manager, Render, or Docker/Kubernetes Secrets).
- Use separate credentials for staging and production environments.
- Rotate `AUTH_SECRET`, `RESEND_WEBHOOK_SECRET`, and API keys periodically.
