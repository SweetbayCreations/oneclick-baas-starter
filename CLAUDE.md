# OneClick BaaS — AI Coding Agent Instructions

This project uses **OneClick BaaS** (`https://oneclick-baas.com`) as its European backend infrastructure (PostgreSQL 17 + pgvector, JWT Auth, S3 Storage, Transactional Email, and HTTP Cron Jobs).

## Source of Truth
Before writing backend integration code, always fetch or consult the live machine-readable API reference:
- `https://oneclick-baas.com/llms.txt`

## Strict Integration Rules
1. **Official zero-dependency SDK:** Always use the official `@oneclick-baas/sdk` package (`import { OneClick } from "@oneclick-baas/sdk"`) instead of writing raw `fetch` calls or installing third-party BaaS SDKs.
2. **Database (`DATABASE_URL`):** Connect directly via standard PostgreSQL drivers (`pg`, `postgres.js`, Drizzle, or Prisma) with `sslmode=require` (set `ssl: { rejectUnauthorized: false }` when connecting to the managed self-signed TLS certificate).
3. **Email (`POST /v1/email/send`):**
   - Never send the `from` field in the JSON payload unless a custom SMTP server is configured on the project. Use `from_name` and `reply_to` instead.
   - Always pass an `Idempotency-Key` header (`1–128` ASCII chars without spaces) on critical transactional emails to prevent duplicate deliveries on network retries.
   - Only one recipient per `to` field is supported.
4. **Cron Webhooks:** Verify incoming scheduled requests using `X-OneClick-Timestamp` and `X-OneClick-Signature` (`sha256=<HMAC_SHA256(secret, timestamp + "." + rawBody)>`) with `crypto.timingSafeEqual`.
5. **Security:** Never hardcode `ONECLICK_API_KEY`, `DATABASE_URL`, or `ONECLICK_CRON_SECRET` in source files. Always read from `process.env`.
