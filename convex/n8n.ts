import { v } from "convex/values";
import { internal } from "./_generated/api";
import { env, internalAction } from "./_generated/server";

const encoder = new TextEncoder();

function toHex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function hmacSha256Hex(secret: string, body: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(body),
  );

  return toHex(signature);
}

/**
 * Send a signed request event to the n8n webhook.
 *
 * The exact JSON body string is signed, so n8n must verify the signature
 * against the raw request body before parsing it.
 */
export const notifyRequest = internalAction({
  args: {
    requestId: v.id("requests"),
    event: v.string(),
  },
  handler: async (ctx, args) => {
    const webhookUrl = env.N8N_WEBHOOK_URL;
    const webhookSecret = env.N8N_WEBHOOK_SECRET;

    if (!webhookUrl || !webhookSecret) {
      console.warn("n8n webhook is not configured; skipping notification");
      return null;
    }

    const data = await ctx.runQuery(
      internal.requests.notificationDataInternal,
      { requestId: args.requestId },
    );

    if (!data) {
      console.warn("Request for n8n notification no longer exists");
      return null;
    }

    const payload = {
      event: args.event,
      requestId: data.requestId,
      tool: {
        id: data.toolId,
        name: data.toolName,
      },
      owner: {
        id: data.ownerId,
        email: data.ownerEmail,
      },
      borrower: {
        id: data.borrowerId,
        email: data.borrowerEmail,
      },
      startDate: data.startDate,
      endDate: data.endDate,
      status: data.status,
    };

    const body = JSON.stringify(payload);
    const signature = await hmacSha256Hex(webhookSecret, body);

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-lendloop-signature": signature,
      },
      body,
    });

    if (!response.ok) {
      throw new Error(`n8n webhook responded with status ${response.status}`);
    }

    return null;
  },
});
