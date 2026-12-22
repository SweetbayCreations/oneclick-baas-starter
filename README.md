# OneClick BaaS — TypeScript & AI Starter

Zero-bloat starter template for **[OneClick BaaS](https://oneclick-baas.com)** — EU-hosted Backend as a Service in 1 click:
- **Isolated PostgreSQL 17 + `pgvector`** (TLS enabled)
- **JWT User Auth** (`/v1/auth/*`)
- **EU S3-Compatible Storage** (10 GB/project with signed URLs)
- **Transactional Email** (5,000/mo with `Idempotency-Key` & custom SMTP support)
- **HMAC-Signed HTTP Cron Jobs**
- **Automated Daily AES-256 Backups**

> **Launch Offer:** Start a 7-day free trial and use code **`EARLY50`** for **50% off your first 3 months (€7.50/mo VAT included, up to 3 isolated projects)**.

## Quick Start

1. Use Node.js **22 or later**. Create a project at [oneclick-baas.com](https://oneclick-baas.com) (a service account and project are required) and copy its API key.
2. Clone this starter and install its dependencies:
   ```bash
   git clone https://github.com/SweetbayCreations/oneclick-baas-starter.git
   cd oneclick-baas-starter
   cp .env.example .env
   npm ci
   ```
3. Set `ONECLICK_API_KEY` in `.env`, then verify authenticated access to your project:
   ```bash
   npm run check
   ```

Expected output: `Connected: { status: "authenticated", project_id: "..." }`.

The check loads `.env` automatically. Keep your project key on a trusted backend; never expose it in browser or mobile code, public environment variables or logs. Leave `TEST_EMAIL_TO` empty unless you explicitly want to send a test email. The health check does not require `DATABASE_URL`.

## Local validation

Run `npm run typecheck` and `npm test`. The tests use a local mock and synthetic credentials; they do not contact OneClick or send real email.

## AI Coding Agents (Codex, Cursor, Claude Code)

The canonical instructions are in [`AGENTS.md`](AGENTS.md), with entry points for Cursor and Claude Code. The live machine-readable API reference is:

- **`https://oneclick-baas.com/llms.txt`**

Ask your AI editor to build features (user registration, file uploads, cron endpoints, or transactional emails) and review the generated backend code against that contract before running it.

## License

MIT — [Sweetbay Creations S.L.](https://oneclick-baas.com)
