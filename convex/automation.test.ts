/// <reference types="vite/client" />

import { convexTest } from "convex-test";
import { afterEach, describe, expect, test } from "vitest";
import { internal } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");
const sharedSecret = "test-shared-secret";
const previousSharedSecret = process.env.N8N_SHARED_SECRET;

afterEach(() => {
  if (previousSharedSecret === undefined) {
    delete process.env.N8N_SHARED_SECRET;
  } else {
    process.env.N8N_SHARED_SECRET = previousSharedSecret;
  }
});

function day(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

async function setup() {
  const t = convexTest(schema, modules);

  const ids = await t.run(async (ctx) => {
    const owner = await ctx.db.insert("users", {
      clerkId: "clerk_a",
      email: "alice@example.com",
      name: "Alice",
      role: "user",
      trustedLender: false,
    });
    const borrower = await ctx.db.insert("users", {
      clerkId: "clerk_b",
      email: "bob@example.com",
      name: "Bob",
      role: "user",
      trustedLender: false,
    });
    const tool = await ctx.db.insert("tools", {
      ownerId: owner,
      name: "Cordless drill",
      category: "Tools",
      condition: "Good",
      description: "18V drill with two batteries.",
      status: "lent",
    });

    return { owner, borrower, tool };
  });

  return { t, ...ids };
}

function authHeaders() {
  return { authorization: `Bearer ${sharedSecret}` };
}

describe("automation boundary", () => {
  test("requires the n8n shared secret on both endpoints", async () => {
    const { t } = await setup();
    process.env.N8N_SHARED_SECRET = sharedSecret;

    const missing = await t.fetch("/api/overdue");
    expect(missing.status).toBe(401);

    const wrong = await t.fetch("/api/overdue", {
      headers: { authorization: "Bearer wrong-secret" },
    });
    expect(wrong.status).toBe(401);

    const unauthorizedAck = await t.fetch("/api/reminders/ack", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ requestIds: [] }),
    });
    expect(unauthorizedAck.status).toBe(401);

    const authorized = await t.fetch("/api/overdue", {
      headers: authHeaders(),
    });
    expect(authorized.status).toBe(200);
    expect(await authorized.json()).toEqual([]);
  });

  test("lists only overdue approved loans and acknowledges them idempotently", async () => {
    const { t, owner, borrower, tool } = await setup();
    process.env.N8N_SHARED_SECRET = sharedSecret;

    const overdueId = await t.run(async (ctx) =>
      ctx.db.insert("requests", {
        toolId: tool,
        ownerId: owner,
        borrowerId: borrower,
        startDate: day(-3),
        endDate: day(-1),
        status: "approved",
      }),
    );

    // Future approved loan: not overdue.
    await t.run(async (ctx) =>
      ctx.db.insert("requests", {
        toolId: tool,
        ownerId: owner,
        borrowerId: borrower,
        startDate: day(1),
        endDate: day(2),
        status: "approved",
      }),
    );

    // Past pending request: not an approved loan.
    await t.run(async (ctx) =>
      ctx.db.insert("requests", {
        toolId: tool,
        ownerId: owner,
        borrowerId: borrower,
        startDate: day(-3),
        endDate: day(-1),
        status: "pending",
      }),
    );

    // Already reminded: must not be returned again.
    await t.run(async (ctx) =>
      ctx.db.insert("requests", {
        toolId: tool,
        ownerId: owner,
        borrowerId: borrower,
        startDate: day(-3),
        endDate: day(-1),
        status: "approved",
        reminderSentAt: 1,
      }),
    );

    const overdueResponse = await t.fetch("/api/overdue", {
      headers: authHeaders(),
    });
    expect(overdueResponse.status).toBe(200);
    expect(await overdueResponse.json()).toEqual([
      {
        requestId: overdueId,
        borrowerEmail: "bob@example.com",
        toolName: "Cordless drill",
        endDate: day(-1),
      },
    ]);

    const firstAck = await t.fetch("/api/reminders/ack", {
      method: "POST",
      headers: {
        ...authHeaders(),
        "content-type": "application/json",
      },
      body: JSON.stringify({ requestIds: [overdueId] }),
    });
    expect(firstAck.status).toBe(200);
    expect(await firstAck.json()).toEqual({ ok: true });

    const afterFirst = await t.run(async (ctx) => ctx.db.get(overdueId));
    expect(afterFirst?.reminderSentAt).toBeTypeOf("number");

    const secondAck = await t.fetch("/api/reminders/ack", {
      method: "POST",
      headers: {
        ...authHeaders(),
        "content-type": "application/json",
      },
      body: JSON.stringify({ requestIds: [overdueId] }),
    });
    expect(secondAck.status).toBe(200);
    expect(await secondAck.json()).toEqual({ ok: true });

    const afterSecond = await t.run(async (ctx) => ctx.db.get(overdueId));
    expect(afterSecond?.reminderSentAt).toBe(afterFirst?.reminderSentAt);

    const afterAck = await t.fetch("/api/overdue", {
      headers: authHeaders(),
    });
    expect(await afterAck.json()).toEqual([]);
  });

  test("markReminderSent updates only unset reminders", async () => {
    const { t, owner, borrower, tool } = await setup();

    const requestId = await t.run(async (ctx) =>
      ctx.db.insert("requests", {
        toolId: tool,
        ownerId: owner,
        borrowerId: borrower,
        startDate: day(-3),
        endDate: day(-1),
        status: "approved",
      }),
    );

    expect(
      await t.mutation(internal.requests.markReminderSent, {
        requestIds: [requestId],
      }),
    ).toEqual({ updated: 1 });

    const afterFirst = await t.run(async (ctx) => ctx.db.get(requestId));
    expect(afterFirst?.reminderSentAt).toBeTypeOf("number");

    expect(
      await t.mutation(internal.requests.markReminderSent, {
        requestIds: [requestId],
      }),
    ).toEqual({ updated: 0 });

    const afterSecond = await t.run(async (ctx) => ctx.db.get(requestId));
    expect(afterSecond?.reminderSentAt).toBe(afterFirst?.reminderSentAt);
  });
});
