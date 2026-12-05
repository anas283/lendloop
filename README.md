This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## n8n request notification workflow

[`n8n/workflow-request-notification.json`](n8n/workflow-request-notification.json) imports a workflow that:

1. Receives `POST` request events on a Webhook with **Raw Body** enabled.
2. Computes an HMAC-SHA256 of the exact raw request body with the **Crypto** node.
3. Uses an **IF** node to compare the hex digest with the
   `x-lendloop-signature` header.
4. Sends a Slack message containing the event, tool, borrower, and dates.
5. Responds `200 {"ok": true}` after Slack succeeds. Invalid signatures go to a
   separate branch and respond `401 {"error": "Invalid signature"}`.

### Credentials (mock documented)

This repository does not contain live Slack or Crypto credentials. The exported
workflow contains placeholders so it is safe to commit:

- **Crypto credential (required for the HMAC):** create a n8n Crypto credential
  named `LendLoop Webhook HMAC` and set **Hmac Secret** to the exact same value
  as the Convex deployment's `N8N_WEBHOOK_SECRET`. Select it on the
  `Crypto - HMAC SHA256` node.
- **Slack credential (mock):** create/select your Slack **Access Token**
  credential on the `Slack - Notify Channel` node, and replace the placeholder
  channel `C0123456789` with your real channel ID or `#channel`. If you use an
  OAuth2 credential instead, also set the node's **Authentication** field to
  **OAuth2**.
- If you prefer email, replace the Slack node with an Email/SMTP node using the
  same message expression. The signature verification must stay in place.

The Crypto node signs the Webhook node's binary property `data`, not the parsed
JSON. This is why **Raw Body** must remain enabled: HMAC must cover the exact
bytes that Convex sent, not a re-serialized object.

### Import

1. In n8n, open **Workflows → Import from File** and choose
   `n8n/workflow-request-notification.json`.
2. Open the `Crypto - HMAC SHA256` node and select the Crypto credential whose
   **Hmac Secret** equals `N8N_WEBHOOK_SECRET`.
3. Open the `Slack - Notify Channel` node, select your Slack credential, and
   replace the placeholder channel.
4. Open the Webhook node and copy either:
   - the **Test URL**, then click **Listen for test event**, or
   - the **Production URL**, then activate the workflow.
5. Configure the Convex deployment:

   ```bash
   npx convex env set N8N_WEBHOOK_URL "https://YOUR_N8N_HOST/webhook/lendloop-request-notification"
   npx convex env set N8N_WEBHOOK_SECRET "the-same-secret-as-the-crypto-credential"
   ```

   `N8N_SHARED_SECRET` is a different secret used for the overdue/reminder API,
   not for webhook signatures.

6. Activate the workflow. For the test URL, keep **Listen for test event**
   active while sending the curl request.

The workflow's production path is `lendloop-request-notification`; the exact URL
depends on your n8n host and whether you use the test or production endpoint.

### Curl: valid signature

Configure Slack first. A valid HMAC reaches Slack before the `200` response; if
Slack is not configured, the request fails at Slack with a `500` even though the
signature was valid.

```bash
export N8N_WEBHOOK_URL="https://YOUR_N8N_HOST/webhook/lendloop-request-notification"
export N8N_WEBHOOK_SECRET="the-same-secret-as-the-crypto-credential"

BODY='{"event":"request.created","requestId":"req_test","tool":{"id":"tool_test","name":"Cordless drill"},"owner":{"id":"user_alice","email":"alice@example.com"},"borrower":{"id":"user_bob","email":"bob@example.com"},"startDate":"2026-12-10","endDate":"2026-12-12","status":"pending"}'

SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac "$N8N_WEBHOOK_SECRET" | awk '{print $NF}')

curl -i -X POST "$N8N_WEBHOOK_URL" \
  -H 'content-type: application/json' \
  -H "x-lendloop-signature: $SIG" \
  --data-raw "$BODY"
```

Expected:

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"ok":true}
```

### Curl: invalid signature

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

The invalid branch never calls Slack. A missing `x-lendloop-signature` header
also fails the IF check and returns the same `401`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
