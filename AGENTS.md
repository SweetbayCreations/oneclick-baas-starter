# OneClick BaaS — coding agent instructions

## Start here

- Use Node.js 22 or later. Run `npm ci`, `npm run typecheck` and `npm test`.
- Use the official `@oneclick-baas/sdk` on a trusted backend. Consult the current
  [API reference](https://oneclick-baas.com/llms.txt) and
  [SDK documentation](https://www.npmjs.com/package/@oneclick-baas/sdk).
  If the reference is unavailable, inspect the installed SDK types and state
  which contract details could not be verified; do not invent endpoints.
- The smoke check is `npm run check`. It requires an authorized project key.
  Leave `TEST_EMAIL_TO` empty for a read-only authenticated ping. Unit tests
  use a local mock and require no project or service credentials.

## Security and operations

- A project key grants project-wide access, including destructive operations.
  Keep `ONECLICK_API_KEY`, `DATABASE_URL` and signing secrets in a trusted
  backend environment or secret store. Never place them in client-side
  bundles, mobile apps, public environment variables, commits, chat or logs.
  A user JWT is not a project API key. Enforce application-level authorization.
- Use HTTPS for the API, except on trusted local development endpoints.
- Prefer read-only checks. Do not send email, create users/files/jobs/backups
  or run migrations against a real project unless explicitly authorized.
  Never perform destructive operations without explicit authorization.
- For direct PostgreSQL access use a standard driver, verified server identity
  and a trusted certificate or CA. Do not disable certificate validation.
  If the required certificate/configuration is not available, stop the
  database connection setup and request the verified configuration.
- For email, use a stable explicit idempotency key and persist the key and
  payload for retries. Do not blindly resend after uncertain delivery.
  Use `from_name` and `reply_to`; only use a supported configured `from`.
- For inbound Cron, Webhooks or Background Jobs, use
  `OneClick.verifyWebhookSignature` with the exact raw body and headers.
  Verify before parsing; deduplicate deliveries durably.
- Never commit `.env` or real credentials. Use only synthetic fixtures in tests.
