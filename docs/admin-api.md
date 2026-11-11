# Admin desk and API

The desk is at `/admin/` on the AM Labs domain. It is not linked from the public site, it sends `noindex`, and `robots.txt` disallows `/admin` and `/api/admin`. The sitemap does not list it.

Public pages stay prerendered. The desk and `/api/admin` run on the Next.js server.

## What you set yourself

Do these four things before the desk works in production. This repository never contains the secrets.

1. Create a Turso access token for the existing database `am-labs-admin` and set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in the Vercel project `am-labs`. The URL is `libsql://am-labs-admin-transcendent-pisces-tmk25r.aws-ap-south-1.turso.io`.
2. Run `pnpm hash-admin-password`, then set `ADMIN_PASSWORD_HASH` to the printed hash and `ADMIN_SESSION_SECRET` to a random string of at least 32 characters.
3. Set `ADMIN_API_KEY` to a random string of at least 16 characters.
4. Optional: set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` so new contact intakes ping you on Telegram. Without them, leads still save to the desk.
5. Check the blocked Vercel deployments described in the server-build pull request. A private repo on the Hobby plan only deploys commits Vercel can tie to the team owner.

Public contact intake (no auth) posts to `/api/intake/` with `{ idea, example, budget, phone, locale }`. It creates a client at stage `lead`, rate-limits by IP, and optionally pings Telegram. Leads show under `/admin/leads/`.

Then run the migration against that database:

```sh
TURSO_DATABASE_URL='libsql://am-labs-admin-transcendent-pisces-tmk25r.aws-ap-south-1.turso.io' \
TURSO_AUTH_TOKEN='<turso-access-token>' \
pnpm migrate
```

`pnpm hash-admin-password` asks for the password twice in the terminal. It refuses a password passed as an argument, and it prints only the scrypt hash.

Amounts are integer minor units. 1500.00 QAR is `150000`. The desk form accepts a decimal amount and stores the minor units.

## Browser session

The sign-in form sets an HMAC-signed cookie named `am_admin`. It is `HttpOnly`, `SameSite=Strict`, `Path=/admin`, and `Secure` on HTTPS. It expires after 7 days. Log out from the desk. Mutating desk forms also send a CSRF token from that session. Five failed sign-ins from one IP lock that IP for 15 minutes. The error is always "Could not sign in."

The cookie is not sent to `/api/admin`. Agents use the bearer key below.

## Agent API

Send `Authorization: Bearer <ADMIN_API_KEY>`. Compare it as a secret. Do not log it. A bad key is limited per IP. A valid key is limited to 120 requests a minute. Every response includes `requestId` and `X-Request-Id`.

Errors look like this:

```json
{ "error": { "code": "unauthorized", "message": "Authentication required." }, "requestId": "00000000-0000-4000-8000-000000000000" }
```

Validation errors add `error.fields`. Codes include `unauthorized`, `invalid`, `not_found`, `rate_limited`, and `unavailable`.

URLs end with a slash because the site uses `trailingSlash`. Replace `https://amlabs.com` and `$ADMIN_API_KEY` when you call them.

```sh
curl -sS "https://amlabs.com/api/admin/clients/?limit=25&offset=0&q=sushinaa&paid=unpaid" \
  -H "Authorization: Bearer $ADMIN_API_KEY"

curl -sS "https://amlabs.com/api/admin/clients/" \
  -H "Authorization: Bearer $ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Sushinaa","contactName":"Abu","email":"abu@example.com","phone":"+97455550000","paidStatus":"unpaid"}'

curl -sS "https://amlabs.com/api/admin/clients/<client-id>/" \
  -H "Authorization: Bearer $ADMIN_API_KEY"

curl -sS -X PATCH "https://amlabs.com/api/admin/clients/<client-id>/" \
  -H "Authorization: Bearer $ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"paidStatus":"overdue"}'

curl -sS -X DELETE "https://amlabs.com/api/admin/clients/<client-id>/" \
  -H "Authorization: Bearer $ADMIN_API_KEY"

curl -sS "https://amlabs.com/api/admin/clients/<client-id>/projects/" \
  -H "Authorization: Bearer $ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Menu","url":"https://example.com","repoUrl":"https://github.com/example/menu","status":"active"}'

curl -sS -X PATCH "https://amlabs.com/api/admin/clients/<client-id>/projects/<project-id>/" \
  -H "Authorization: Bearer $ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"status":"paused"}'

curl -sS -X DELETE "https://amlabs.com/api/admin/clients/<client-id>/projects/<project-id>/" \
  -H "Authorization: Bearer $ADMIN_API_KEY"

curl -sS "https://amlabs.com/api/admin/clients/<client-id>/payments/" \
  -H "Authorization: Bearer $ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"amount":150000,"currency":"QAR","status":"unpaid","dueDate":"2026-11-01","note":"Deposit"}'

curl -sS -X PATCH "https://amlabs.com/api/admin/clients/<client-id>/payments/<payment-id>/" \
  -H "Authorization: Bearer $ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"status":"paid"}'

curl -sS -X DELETE "https://amlabs.com/api/admin/clients/<client-id>/payments/<payment-id>/" \
  -H "Authorization: Bearer $ADMIN_API_KEY"

curl -sS -X POST "https://amlabs.com/api/admin/clients/<client-id>/mark-paid/" \
  -H "Authorization: Bearer $ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"amount":150000,"currency":"QAR"}'

curl -sS "https://amlabs.com/api/admin/clients/<client-id>/notes/" \
  -H "Authorization: Bearer $ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"body":"Prefers WhatsApp."}'

curl -sS -X PATCH "https://amlabs.com/api/admin/clients/<client-id>/notes/<note-id>/" \
  -H "Authorization: Bearer $ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"body":"Prefers WhatsApp in the afternoon."}'

curl -sS -X DELETE "https://amlabs.com/api/admin/clients/<client-id>/notes/<note-id>/" \
  -H "Authorization: Bearer $ADMIN_API_KEY"
```

List filters:

- `q` searches name, contact name, and email. The text is matched literally.
- `paid` is `paid`, `unpaid`, or `overdue`.
- `limit` defaults to 25 and caps at 100.
- `offset` defaults to 0. The desk uses `page` the same way.

`paidStatus` on a client is the badge. Payment rows are the ledger. Mark paid with an amount, in minor units, records that QAR payment and sets the badge to paid. A call with no amount still sets the badge to paid and closes unpaid or overdue payments.

Project `status` is `active`, `paused`, or `archived`.
