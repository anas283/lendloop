import { httpRouter } from "convex/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { env, httpAction } from "./_generated/server";

const http = httpRouter();

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function isAuthorized(request: Request) {
  const sharedSecret = env.N8N_SHARED_SECRET;
  if (!sharedSecret) {
    return false;
  }

  return request.headers.get("authorization") === `Bearer ${sharedSecret}`;
}

http.route({
  path: "/api/overdue",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    if (!isAuthorized(request)) {
      return json({ error: "Unauthorized" }, 401);
    }

    const overdue = await ctx.runQuery(
      internal.requests.listOverdueInternal,
      {},
    );

    return json(overdue);
  }),
});

http.route({
  path: "/api/reminders/ack",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    if (!isAuthorized(request)) {
      return json({ error: "Unauthorized" }, 401);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON body" }, 400);
    }

    if (typeof body !== "object" || body === null) {
      return json({ error: "Body must be a JSON object" }, 400);
    }

    const rawIds = (body as { requestIds?: unknown }).requestIds;
    if (
      !Array.isArray(rawIds) ||
      rawIds.length > 500 ||
      !rawIds.every((id): id is string => typeof id === "string")
    ) {
      return json({ error: "requestIds must be an array of strings" }, 400);
    }

    try {
      await ctx.runMutation(internal.requests.markReminderSent, {
        requestIds: rawIds as Id<"requests">[],
      });
    } catch {
      return json({ error: "Invalid requestIds" }, 400);
    }

    return json({ ok: true });
  }),
});

export default http;
