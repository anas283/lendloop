# LendLoop

LendLoop is a small community tool-lending app. Neighbors list things they own,
other people ask to borrow them for a date range, and the owner approves,
declines, and eventually marks the item returned. An admin can oversee every
listing, loan, and account.

The app is deliberately narrow: one public catalog, one dashboard, a server-side
role model, and two n8n automations for notifications and overdue reminders.

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) | Server/client routing, fast local builds. |
| UI | React 19 + Tailwind CSS 4 | Small surface area, consistent utility styling. |
| Auth | Clerk | Hosted sign-in and JWT templates for Convex. |
| Backend | Convex | Reactive queries, mutations, HTTP actions, scheduler. |
| Automation | n8n | Visual workflows for signed notifications and reminders. |
| Tests | Vitest + `convex-test` | In-memory backend tests with mocked identities. |

## Repository map

```
app/
  page.tsx                     Public catalog + borrow modal trigger
  dashboard/page.tsx           Overview, role card, tool CRUD, tabs
  dashboard/RequestsPanel.tsx  Incoming and outgoing requests
  dashboard/AdminPanel.tsx     Admin listings, loans, and users
components/
  RequestBorrowModal.tsx       Accessible date-range dialog
  QueryErrorBoundary.tsx       Keeps one failed query from blanking the page
  ui/                          Shared badges, states, and form tokens
convex/
  schema.ts                    users / tools / requests
  lib/auth.ts                  requireUser / requireAdmin (DB-backed)
  users.ts                     Sync, me, admin list, trusted lender
  tools.ts                     Public catalog, CRUD, admin listings
  requests.ts                  Request lifecycle + overdue/ack internals
  n8n.ts                       Signed webhook action
  http.ts                      Bearer-authenticated automation endpoints
  *.test.ts                    Backend test suites
n8n/
  workflow-request-notification.json
  workflow-overdue-reminders.json
```

## Local setup

### Prerequisites

- Node.js 20 or newer and npm
- A Clerk account and application
- A Convex account (the CLI prompts you to sign in)
- Optional: an n8n instance and a Slack workspace for the automations

### 1. Install dependencies

```bash
npm ci
```

### 2. Create `.env.local`

```bash
cp .env.example .env.local
```

`.env.local` is git-ignored. `.env.example` contains only blank placeholders.
Fill in the two Clerk keys now; leave the Convex values blank so the CLI can
write them in the next step. See the
[environment variables](#environment-variables) table for every value.

### 3. Configure Convex

```bash
npx convex dev
```

The first run prompts you to sign in and create or select a project. It writes
`CONVEX_DEPLOYMENT`, `NEXT_PUBLIC_CONVEX_URL`, and
`NEXT_PUBLIC_CONVEX_SITE_URL` into the existing `.env.local`, generates
`convex/_generated`, and pushes the functions. Leave it running while you
develop, or use `npx convex dev --once` for a one-shot sync.

Set the Clerk issuer domain on the Convex deployment:

```bash
npx convex env set CLERK_JWT_ISSUER_DOMAIN "https://your-clerk-frontend-api"
```

The value is your Clerk **Frontend API URL**, for example
`https://verb-noun-00.clerk.accounts.dev`. You can find it in the Clerk
dashboard under **API keys**.

### 4. Configure Clerk

1. Create a Clerk application.
2. Confirm the publishable and secret keys are in `.env.local`.
3. Open **JWT templates → New → Convex**. The app requests the template named
   `convex`, so keep that name. The token must include:
   - `aud: "convex"`
   - `email` (for example `{{user.primary_email_address}}`)
   - `name` (for example `{{user.full_name}}`)

   Convex's `users.store` mutation requires an email claim; without it the first
   sign-in fails to sync.

Keep the Convex dev process running in one terminal.

### 5. Run the app

```bash
npm run dev
```

Open <http://localhost:3000>. Sign in, then visit `/dashboard`.

### 6. Bootstrap the first admin

New users are created with `role: "user"`. Promote one account from the CLI
after that person has signed in at least once:

```bash
npx convex run users:makeAdmin '{"email":"you@example.com"}'
```

Sign out and back in, or refresh the dashboard. The **Admin** tab appears only
when the database row has `role: "admin"`.

### 7. Optional: n8n

Both workflows are optional. The app works without them; request lifecycle
notifications are skipped when `N8N_WEBHOOK_URL`/`N8N_WEBHOOK_SECRET` are unset,
and overdue reminders simply never run. See [n8n workflows](#n8n-workflows).

## Environment variables

Never commit real values. Only `.env.example` belongs in git.

| Variable | Where it lives | Required | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `.env.local` | Yes | Clerk browser key (`pk_test_…` / `pk_live_…`). |
| `CLERK_SECRET_KEY` | `.env.local` | Yes | Clerk server key. Never expose to the browser. |
| `CONVEX_DEPLOYMENT` | `.env.local` | Yes | Deployment selector written by `npx convex dev`. |
| `NEXT_PUBLIC_CONVEX_URL` | `.env.local` | Yes | Convex client URL (`https://<deployment>.convex.cloud`). |
| `NEXT_PUBLIC_CONVEX_SITE_URL` | `.env.local` | Yes | Convex HTTP URL (`https://<deployment>.convex.site`). |
| `CLERK_JWT_ISSUER_DOMAIN` | Convex deployment env | Yes | Clerk Frontend API URL used by `convex/auth.config.ts`. |
| `N8N_SHARED_SECRET` | Convex env + n8n env | Optional | Bearer token for `GET /api/overdue` and `POST /api/reminders/ack`. |
| `N8N_WEBHOOK_URL` | Convex env | Optional | n8n webhook that receives signed request events. |
| `N8N_WEBHOOK_SECRET` | Convex env + n8n Crypto credential | Optional | HMAC-SHA256 secret for `x-lendloop-signature`. |
| `CONVEX_SITE_URL` | n8n env only | Optional | Base URL the overdue workflow calls, with no trailing slash. |

Set Convex deployment values with:

```bash
npx convex env set CLERK_JWT_ISSUER_DOMAIN "https://your-clerk-frontend-api"
npx convex env set N8N_SHARED_SECRET "replace-with-a-long-random-value"
npx convex env set N8N_WEBHOOK_URL "https://your-n8n-host/webhook/lendloop-request-notification"
npx convex env set N8N_WEBHOOK_SECRET "replace-with-a-different-long-random-value"
```

List them without printing values:

```bash
npx convex env list | cut -d= -f1
```

`N8N_SHARED_SECRET` and `N8N_WEBHOOK_SECRET` are intentionally different. One
authenticates the scheduled API calls; the other signs event webhooks.

## Architecture

### Data model

**`users`**

| Field | Type | Notes |
| --- | --- | --- |
| `clerkId` | string | Clerk subject; unique index `by_clerkId`. |
| `email` | string | Indexed `by_email`; used for admin bootstrap. |
| `name` | string? | Optional display name from Clerk. |
| `role` | `"admin" \| "user"` | Source of truth for RBAC. |
| `trustedLender` | boolean | Admin-managed flag (stored and displayed today). |

**`tools`**

| Field | Type | Notes |
| --- | --- | --- |
| `ownerId` | `Id<"users">` | Indexed `by_owner`. |
| `name` | string | Trimmed, max 120. |
| `category` | string | Trimmed, max 60. |
| `condition` | string | Trimmed, max 60. |
| `description` | string | Trimmed, max 2000. Never returned publicly. |
| `status` | `"available" \| "lent" \| "unavailable"` | Indexed `by_status`. |

**`requests`**

| Field | Type | Notes |
| --- | --- | --- |
| `toolId` | `Id<"tools">` | Indexed `by_tool`. |
| `ownerId` | `Id<"users">` | Denormalized for owner queries; indexed `by_owner`. |
| `borrowerId` | `Id<"users">` | Indexed `by_borrower`. |
| `startDate` | string | Inclusive `YYYY-MM-DD`, UTC. |
| `endDate` | string | Inclusive `YYYY-MM-DD`, UTC; must be after start. |
| `status` | `"pending" \| "approved" \| "declined" \| "returned"` | Indexed `by_status`. |
| `reminderSentAt` | number? | Set by the idempotent ack endpoint. |

### Request state machine

```text
                    approve (owner or admin)
   pending ──────────────────────────────────────▶ approved
      │                                               │
      │ decline (owner or admin)                      │ markReturned (owner or admin)
      ▼                                               ▼
   declined                                        returned
```

Tool status moves with the request:

- `approveRequest` sets the request to `approved` and the tool to `lent`.
- `markReturned` sets the request to `returned` and the tool back to
  `available`.
- `declineRequest` changes only the request; the tool stays available.
- `declined` and `returned` are terminal; no further transitions are allowed.

Request rules enforced in `convex/requests.ts`:

- You cannot request your own tool.
- The tool must be `available`.
- `startDate < endDate`, both valid calendar dates, and `startDate` is not in
  the past (UTC).
- A new request cannot overlap any `pending` or `approved` request for the same
  tool. `declined` and `returned` ranges do not block a new request.
- Only the tool owner or an admin may approve, decline, or mark returned.

### Authentication flow

1. Clerk signs the user in and issues the `convex` JWT template.
2. Convex validates the token with the issuer in `convex/auth.config.ts`.
3. `components/SyncUser.tsx` calls `users.store`, which upserts by
   `identity.subject` and preserves existing `role` and `trustedLender`.
4. `requireUser` loads the database row by `identity.subject`; `requireAdmin`
   checks that row's `role`.
5. The client never supplies a role. Even a hand-crafted mutation call is
   rejected by the server.

### Automation boundary

| Endpoint | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/overdue` | `GET` | `Authorization: Bearer $N8N_SHARED_SECRET` | Approved loans past `endDate` with no reminder yet. |
| `/api/reminders/ack` | `POST` | Same bearer secret | Marks a batch of request IDs as reminded. |

The request lifecycle mutations schedule `internal.n8n.notifyRequest` with one
of `request.created`, `request.approved`, `request.declined`, or
`request.returned`. The action signs the exact JSON body with HMAC-SHA256 and
posts it to `N8N_WEBHOOK_URL`.

## Security decisions

**Server-side RBAC.** Roles live in the `users` table and are read through
`requireUser`/`requireAdmin`. Client-supplied roles are ignored. Admin queries
and mutations fail with exactly `Forbidden` for normal users, and the tests call
those functions directly to prove it.

**Public field stripping.** `tools.listPublic` returns only `_id`, `name`,
`category`, `condition`, and `status`, and only for `available` tools. It does
not return `ownerId`, `description`, or owner details, so the public page cannot
leak who owns an item.

**Signed webhooks.** `convex/n8n.ts` computes HMAC-SHA256 over the exact
`JSON.stringify(payload)` string and sends it as `x-lendloop-signature`. The n8n
workflow enables **Raw Body**, signs the raw binary property, and returns `401`
before Slack if the signature does not match. Verifying parsed JSON would be
incorrect because re-serialization can change the bytes.

**Bearer secret for automation.** Both HTTP endpoints require the shared
`N8N_SHARED_SECRET` and return `401` when it is missing or wrong. The secret is
never sent to the browser. The endpoints also validate the ack body shape and
cap batches at 500 IDs.

**Idempotent acknowledgement.** `markReminderSent` skips requests that already
have `reminderSentAt`, so retries do not move the timestamp or re-notify. The
overdue query excludes acknowledged requests.

**No secrets in the repository.** `.env*` is ignored except `.env.example`.
The n8n JSON files contain placeholder credential IDs and a dummy channel
(`C0123456789`), not live credentials.

**Input bounds and validation.** Text fields are trimmed and length-limited;
dates must be real `YYYY-MM-DD` values; public and admin queries use `.take()`
caps; request batches are capped.

## n8n workflows

### 1. Request notification

[`n8n/workflow-request-notification.json`](n8n/workflow-request-notification.json)

Flow:

1. **Webhook** — `POST`, response mode **Using Respond to Webhook Node**, **Raw
   Body enabled**.
2. **Crypto** — HMAC action, SHA-256, hex output, signing the raw binary
   property `data` (not parsed JSON).
3. **IF** — compares the computed `signature` with the
   `x-lendloop-signature` header.
4. **Slack** — true branch posts the event, tool, borrower, dates, status, and
   request ID.
5. **Respond to Webhook** — `200 {"ok":true}` after Slack succeeds; the false
   branch returns `401 {"error":"Invalid signature"}` without calling Slack.

**Credentials (placeholders, safe to commit):**

- Create a **Crypto** credential named `LendLoop Webhook HMAC` with **Hmac
  Secret** equal to `N8N_WEBHOOK_SECRET`. Select it on the Crypto node.
- Create/select a **Slack Access Token** credential on the Slack node and
  replace `C0123456789` with your channel ID or `#channel`. If you use OAuth2,
  also switch the node's **Authentication** field to **OAuth2**.

**Import:**

1. In n8n: **Workflows → Import from File** →
   `n8n/workflow-request-notification.json`.
2. Select the Crypto credential and the Slack credential/channel.
3. Copy the Webhook **Test URL** (keep **Listen for test event** active) or the
   **Production URL** and activate the workflow.
4. Point Convex at the same URL:

   ```bash
   npx convex env set N8N_WEBHOOK_URL "https://your-n8n-host/webhook/lendloop-request-notification"
   npx convex env set N8N_WEBHOOK_SECRET "the-same-value-as-the-crypto-credential"
   ```

   The production path is `lendloop-request-notification`.

**Curl: valid signature** (Slack must be configured first; a valid signature
reaches Slack before the `200` response):

```bash
export N8N_WEBHOOK_URL="https://your-n8n-host/webhook/lendloop-request-notification"
export N8N_WEBHOOK_SECRET="the-same-value-as-the-crypto-credential"

BODY='{"event":"request.created","requestId":"req_test","tool":{"id":"tool_test","name":"Cordless drill"},"owner":{"id":"user_alice","email":"alice@example.com"},"borrower":{"id":"user_bob","email":"bob@example.com"},"startDate":"2026-12-10","endDate":"2026-12-12","status":"pending"}'

SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac "$N8N_WEBHOOK_SECRET" | awk '{print $NF}')

curl -i -X POST "$N8N_WEBHOOK_URL" \
  -H 'content-type: application/json' \
  -H "x-lendloop-signature: $SIG" \
  --data-raw "$BODY"
```

Expected after Slack is configured:

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"ok":true}
```

**Curl: invalid signature:**

```bash
curl -i -X POST "$N8N_WEBHOOK_URL" \
  -H 'content-type: application/json' \
  -H 'x-lendloop-signature: 0000000000000000000000000000000000000000000000000000000000000000' \
  --data-raw "$BODY"
```

Expected:

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8

{"error":"Invalid signature"}
```

A missing header also fails the IF check and returns `401`.

### 2. Overdue reminders

[`n8n/workflow-overdue-reminders.json`](n8n/workflow-overdue-reminders.json)

Flow:

1. **Schedule Trigger** — daily at **09:00** in the workflow/instance timezone.
2. **HTTP Request** — `GET {CONVEX_SITE_URL}/api/overdue` with
   `Authorization: Bearer {N8N_SHARED_SECRET}`.
3. **Loop Over Items** — batches of 10.
4. **Slack** — one reminder per loan with tool, borrower, due date, and request
   ID.
5. **Merge** — restores the original `requestId` after Slack replaces the item.
6. **Code** — builds `{ requestIds: [...] }`.
7. **HTTP Request** — `POST {CONVEX_SITE_URL}/api/reminders/ack`.
8. **NoOp** — done branch.

The Convex endpoint returns only `approved` loans whose `endDate` is before
today in UTC and whose `reminderSentAt` is unset. Acking a batch sets
`reminderSentAt`, so a successful run does not repeat the same reminders.

**Import and configuration:**

1. In n8n: **Workflows → Import from File** →
   `n8n/workflow-overdue-reminders.json`.
2. Select your Slack **Access Token** credential on
   `Slack - Send Overdue Reminder` and replace `C0123456789` with the real
   channel.
3. Set these in the n8n process environment (Docker `.env`,
   `docker-compose.yml`, systemd unit, or n8n Cloud variables), then restart:

   ```bash
   # No trailing slash.
   CONVEX_SITE_URL=https://your-deployment.convex.site
   N8N_SHARED_SECRET=the-same-value-set-on-convex
   ```

   The workflow reads them with `$env`. If your instance sets
   `N8N_BLOCK_ENV_ACCESS_IN_NODE=true`, set it to `false` or use n8n Variables
   instead.

4. Confirm Convex has the same bearer secret:

   ```bash
   npx convex env set N8N_SHARED_SECRET "the-same-value"
   ```

5. Save and activate the workflow.

**Failure behavior:** both HTTP Request nodes and Slack are set to
`onError: stopWorkflow`, and **Never Error** is off. Any non-2xx response or
Slack failure stops the execution. Because a batch is acknowledged only after
all its Slack messages succeed, a retry can resend a batch that was notified but
not acknowledged.

**Endpoint smoke test:**

```bash
curl -i "$CONVEX_SITE_URL/api/overdue" \
  -H "Authorization: Bearer $N8N_SHARED_SECRET"

curl -i -X POST "$CONVEX_SITE_URL/api/reminders/ack" \
  -H "Authorization: Bearer $N8N_SHARED_SECRET" \
  -H 'content-type: application/json' \
  -d '{"requestIds":[]}'
```

Both should return `200` with an empty result, or `401` without the header.

## Demo script: two users + admin

Use three accounts. Two browser profiles or one normal window plus an incognito
window keeps the sessions separate.

**Cast**

- **Alice** — tool owner
- **Bob** — borrower
- **Ada** — admin

Dates must be in the future and the end date must be after the start date.

1. **Alice signs in** and opens `/dashboard`.
2. Alice creates a tool: name `Cordless drill`, category `Tools`, condition
   `Good`, description `18V with two batteries`. It starts as `available`.
3. **Bob signs in** in the second profile and opens `/`.
4. Bob sees the drill in the public grid. The card shows name, category,
   condition, and status only — no owner or description.
5. Bob clicks **Request**, chooses a future range, and sends it. The request
   becomes `pending`.
6. **Alice** opens `/dashboard → Incoming requests`, sees Bob's request, and
   clicks **Approve**. The request becomes `approved` and the tool becomes
   `lent`; the drill disappears from the public grid.
7. **Bob** opens `/dashboard → My requests` and sees the approved loan.
8. Alice clicks **Mark returned**. The request becomes `returned` and the tool
   becomes `available`; it reappears on `/`.
9. **Decline path:** Bob requests the drill again. Alice clicks **Decline**. The
   request becomes `declined` and the tool stays available.
10. **Admin:** promote Ada after she has signed in:
    `npx convex run users:makeAdmin '{"email":"ada@example.com"}'`.
    Refresh. Ada sees the **Admin** tab with every listing, every loan, and every
    user. She can remove any tool and toggle trusted-lender.
11. **Negative check:** while signed in as Bob, a direct admin mutation fails
    with `Forbidden`. The test suite proves this with `convex/admin.test.ts`.

## Testing and verification

```bash
npm test              # 12 backend tests
npm run build         # production build
npm run lint          # eslint
npx convex dev --once # one-shot typegen + push
```

What the tests cover:

- `convex/tools.test.ts` — public field stripping, owner-or-admin edits,
  anonymous rejection.
- `convex/requests.test.ts` — end-to-end lifecycle, date/ownership/availability
  validation, overlap rules, terminal-state guards, admin actions.
- `convex/admin.test.ts` — normal users get `Forbidden` from every admin
  function; admins can list, remove, toggle, and read.
- `convex/automation.test.ts` — bearer auth on both endpoints, overdue
  filtering, and idempotent acknowledgement.

## What I'd do for production

- **Deploy** Convex to a production deployment and Next.js to Vercel, with a
  separate Clerk production instance and production JWT template.
- **Secret management**: move secrets to a managed vault with rotation; never
  print them in CI logs. Use distinct secrets per environment.
- **Harden the automation boundary**: constant-time bearer comparison, rate
  limiting, IP allowlisting or mTLS for n8n, request timestamp/nonce to prevent
  replay, and a rotation plan.
- **Enforce trusted-lender semantics.** Today the flag is stored and shown but
  does not change any permission. Production should define what it unlocks and
  enforce it server-side.
- **Add operational visibility**: structured logs, error tracking, metrics for
  webhook failures and reminder lag, and alerts for repeated 401/5xx.
- **Reliability**: retries with backoff, a dead-letter queue for notifications,
  and a reconciliation job for missed overdue runs.
- **Data scale**: cursor pagination, more indexes, and archival for old
  requests. Current queries cap at 100/200 rows.
- **Product gaps**: cancel/edit requests, extensions, item photos, search,
  categories as a controlled list, and email/push notifications.
- **Quality**: Playwright end-to-end tests, an accessibility audit, CSP and
  security headers, dependency scanning, and CI on every PR.
- **Operations**: backups plus a restore drill, schema migrations with
  `@convex-dev/migrations`, audit logs, and retention rules.
- **Admin bootstrap**: replace the CLI promotion with a controlled, audited
  flow.

## Known limitations and tradeoffs

- **`trustedLender` is not enforced yet.** It is stored, listed, and toggled,
  but no mutation checks it. This is the biggest functional gap.
- **Notifications are Slack-only.** There is no direct email path; email would
  require replacing the Slack node with an SMTP/Email node.
- **n8n was validated statically.** The JSON matches current node parameters,
  but this repo does not include a running n8n instance, so the workflows were
  not executed end-to-end here. Slack credentials and channel IDs are
  placeholders.
- **Best-effort webhook scheduling.** Request mutations schedule the n8n action,
  but a webhook failure is logged and does not roll back the request. That is
  intentional: lending should work even when automation is down.
- **Reminder retries can duplicate messages.** A batch is acknowledged only
  after every Slack message succeeds, so a partial failure retries the whole
  batch.
- **No request cancellation or date edits.** `pending` can only be approved or
  declined; `approved` can only be returned.
- **Date-only, UTC semantics.** There is no per-user timezone or partial-day
  support, and "today" is computed in UTC on the server.
- **Hard caps.** Public listings cap at 100, admin listings at 200, and request
  lists at 100. There is no pagination UI.
- **No image uploads.** Tools are text-only.
- **Admin bootstrap is manual.** The first admin must be promoted with
  `npx convex run users:makeAdmin`.
- **Local setup requires manual Clerk configuration.** The `convex` JWT
  template and `CLERK_JWT_ISSUER_DOMAIN` must be set by hand; there is no
  automation for it.
- **No production deployment was performed.** The checked-in configuration
  targets a development deployment.

## Fresh-clone setup test

Run this on a machine with Node 20+, npm, git, and network access:

```bash
git clone <your-repo-url> lendloop
cd lendloop
npm ci

# Create the local env file first so the CLI can add the Convex values to it.
cp .env.example .env.local
# Add your Clerk publishable and secret keys to .env.local.

# Convex: sign in, create/select a project, and write env vars.
npx convex dev
# Once the deployment exists, set the issuer (in a second terminal):
npx convex env set CLERK_JWT_ISSUER_DOMAIN "https://your-clerk-frontend-api"

# Clerk: create the app and add the "convex" JWT template with aud/email/name.

npm run build
npm test
npx convex dev --once
npm run dev
```

Expected result:

- `npm run build` prints `Compiled successfully` and lists `/` and `/dashboard`.
- `npm test` reports `12 passed`.
- `npx convex dev --once` prints `Convex functions ready!`.
- `/` renders the public catalog with the **How it works** line.
- Sign-in creates a `users` row; `/dashboard` renders the Overview tab.
- After promotion, the Admin tab appears for the admin account only.

If the first `npx convex dev` fails because `CLERK_JWT_ISSUER_DOMAIN` is missing,
set it with `npx convex env set` and rerun `npx convex dev --once`.

## Final submission checklist

- [ ] `.env.local` is untracked; only `.env.example` is committed.
- [ ] No live secrets in tracked files or git history.
- [ ] `npm ci` completes from a clean clone.
- [ ] `npm run build` passes.
- [ ] `npm test` passes (12/12).
- [ ] `npm run lint` has 0 errors.
- [ ] `npx convex dev --once` passes.
- [ ] Clerk has the `convex` JWT template with `aud`, `email`, and `name`.
- [ ] `CLERK_JWT_ISSUER_DOMAIN` is set on the Convex deployment.
- [ ] `N8N_SHARED_SECRET`, `N8N_WEBHOOK_URL`, and `N8N_WEBHOOK_SECRET` are set
      if the automations are enabled.
- [ ] The admin account is promoted and the Admin tab renders for it only.
- [ ] Both n8n workflows are imported, credentials selected, and activated.
- [ ] Valid and invalid signature curls return `200` and `401`.
- [ ] `GET /api/overdue` returns `200` with the bearer token and `401` without
      it.
- [ ] The two-user + admin demo completes end to end.
- [ ] `n8n/`, `components/ui/`, and this README are committed.
- [ ] No temporary debug queries or unused scratch files remain.
- [ ] Screenshots are captured from the checklist (public desktop/mobile,
      dashboard, modal, admin, empty/error states).
