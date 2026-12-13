# OneClick BaaS — TypeScript & AI Starter

Zero-bloat starter template for **[OneClick BaaS](https://oneclick-baas.com)** — EU-hosted Backend as a Service in 1 click:
- **Isolated PostgreSQL 17 + `pgvector`** (TLS enabled)
- **JWT User Auth** (`/v1/auth/*`)
- **EU S3-Compatible Storage** (10 GB/project with signed URLs)
- **Transactional Email** (5,000/mo with `Idempotency-Key` & custom SMTP support)
- **HMAC-Signed HTTP Cron Jobs**
- **Automated Daily AES-256 Backups**

> **Launch Offer:** Start a 7-day free trial and use code **`EARLY50`** for **50% off your first 3 months (€7.50/mo VAT included, up to 3 isolated projects)**.

## Quick Start (60 seconds)

1. Create a project at [oneclick-baas.com](https://oneclick-baas.com) and copy your `API_KEY` and `DATABASE_URL`.
2. Clone and configure this starter:
   ```bash
   git clone https://github.com/SweetbayCreations/oneclick-baas-starter.git
   cd oneclick-baas-starter
   cp .env.example .env
   npm install
   ```
3. Verify your connection and database:
   ```bash
   npm run check
   ```

## AI Coding Agents (Cursor, Claude Code, Windsurf)

This repository includes `.cursorrules` and `CLAUDE.md` pre-configured to point your AI assistant to our live machine-readable spec:

- **`https://oneclick-baas.com/llms.txt`**

Ask your AI editor to build features (user registration, file uploads, cron endpoints, or transactional emails) and it will automatically follow the exact REST contract.

## License

MIT — [Sweetbay Creations S.L.](https://oneclick-baas.com)
