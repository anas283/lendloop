/// <reference types="vite/client" />

import { convexTest } from "convex-test";
import { describe, expect, test } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

const baseTool = {
  name: "Cordless drill",
  category: "Tools",
  condition: "Good",
  description: "18V drill with two batteries.",
};

/** A YYYY-MM-DD date offset from today in UTC, matching the backend's clock. */
function day(offset: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

async function setup() {
  const t = convexTest(schema, modules);

  const users = await t.run(async (ctx) => {
    const alice = await ctx.db.insert("users", {
      clerkId: "clerk_a",
      email: "alice@example.com",
      name: "Alice",
      role: "user",
      trustedLender: false,
    });
    const bob = await ctx.db.insert("users", {
      clerkId: "clerk_b",
      email: "bob@example.com",
      name: "Bob",
      role: "user",
      trustedLender: false,
    });
    const admin = await ctx.db.insert("users", {
      clerkId: "clerk_admin",
      email: "admin@example.com",
      name: "Ada Admin",
      role: "admin",
      trustedLender: true,
    });

    return { alice, bob, admin };
  });

  return { t, users };
}

describe("requests", () => {
  test("two users complete request, approval, and return end to end", async () => {
    const { t, users } = await setup();
    const asAlice = t.withIdentity({ subject: "clerk_a" });
    const asBob = t.withIdentity({ subject: "clerk_b" });

    const toolId = await asAlice.mutation(api.tools.create, baseTool);

    const requestId = await asBob.mutation(api.requests.requestBorrow, {
      toolId,
      startDate: day(3),
      endDate: day(7),
    });

    // Bob sees his own request with tool and owner details.
    const bobRequests = await asBob.query(api.requests.myRequests, {});
    expect(bobRequests).toHaveLength(1);
    expect(bobRequests[0]).toMatchObject({
      _id: requestId,
      status: "pending",
      startDate: day(3),
      endDate: day(7),
      ownerId: users.alice,
      borrowerId: users.bob,
    });
    expect(bobRequests[0]?.tool?.name).toBe(baseTool.name);
    expect(bobRequests[0]?.owner?.name).toBe("Alice");

    // Alice sees the incoming request with borrower details.
    const aliceIncoming = await asAlice.query(
      api.requests.incomingRequests,
      {},
    );
    expect(aliceIncoming).toHaveLength(1);
    expect(aliceIncoming[0]?._id).toBe(requestId);
    expect(aliceIncoming[0]?.borrower?.name).toBe("Bob");
    expect(aliceIncoming[0]?.borrower?.email).toBe("bob@example.com");

    // Bob is neither the owner nor an admin, so every action is rejected.
    await expect(
      asBob.mutation(api.requests.approveRequest, { requestId }),
    ).rejects.toThrow(/Only the owner or an admin can approve this request/);
    await expect(
      asBob.mutation(api.requests.declineRequest, { requestId }),
    ).rejects.toThrow(/Only the owner or an admin can decline this request/);
    await expect(
      asBob.mutation(api.requests.markReturned, { requestId }),
    ).rejects.toThrow(
      /Only the owner or an admin can mark this request returned/,
    );

    // The failed calls left the request pending and the tool available.
    expect(await t.run(async (ctx) => ctx.db.get(requestId))).toMatchObject({
      status: "pending",
    });
    expect(await t.run(async (ctx) => ctx.db.get(toolId))).toMatchObject({
      status: "available",
    });

    // The owner approves; the tool leaves the public list.
    await asAlice.mutation(api.requests.approveRequest, { requestId });

    expect(await t.run(async (ctx) => ctx.db.get(requestId))).toMatchObject({
      status: "approved",
    });
    expect(await t.run(async (ctx) => ctx.db.get(toolId))).toMatchObject({
      status: "lent",
    });
    expect(await t.query(api.tools.listPublic, {})).toEqual([]);

    // The borrower still cannot close the loan.
    await expect(
      asBob.mutation(api.requests.markReturned, { requestId }),
    ).rejects.toThrow(
      /Only the owner or an admin can mark this request returned/,
    );

    // The owner marks it returned; the tool is available again.
    await asAlice.mutation(api.requests.markReturned, { requestId });

    expect(await t.run(async (ctx) => ctx.db.get(requestId))).toMatchObject({
      status: "returned",
    });
    expect(await t.run(async (ctx) => ctx.db.get(toolId))).toMatchObject({
      status: "available",
    });

    const publicAgain = await t.query(api.tools.listPublic, {});
    expect(publicAgain.map((tool) => tool._id)).toEqual([toolId]);
  });

  test("validates dates, ownership, availability, and overlapping ranges", async () => {
    const { t } = await setup();
    const asAlice = t.withIdentity({ subject: "clerk_a" });
    const asBob = t.withIdentity({ subject: "clerk_b" });

    const toolId = await asAlice.mutation(api.tools.create, baseTool);

    // Owners cannot request their own tools.
    await expect(
      asAlice.mutation(api.requests.requestBorrow, {
        toolId,
        startDate: day(3),
        endDate: day(7),
      }),
    ).rejects.toThrow("You cannot request your own tool");

    // Start must be strictly before end.
    await expect(
      asBob.mutation(api.requests.requestBorrow, {
        toolId,
        startDate: day(4),
        endDate: day(4),
      }),
    ).rejects.toThrow("Start date must be before end date");

    // Start cannot be in the past.
    await expect(
      asBob.mutation(api.requests.requestBorrow, {
        toolId,
        startDate: day(-1),
        endDate: day(2),
      }),
    ).rejects.toThrow("Start date cannot be in the past");

    // A valid range becomes a pending request.
    const firstId = await asBob.mutation(api.requests.requestBorrow, {
      toolId,
      startDate: day(3),
      endDate: day(7),
    });

    // Overlapping pending requests for the same tool are rejected.
    await expect(
      asBob.mutation(api.requests.requestBorrow, {
        toolId,
        startDate: day(5),
        endDate: day(9),
      }),
    ).rejects.toThrow(
      /already has a pending or approved request in that date range/,
    );

    // A range that starts after the existing loan ends is allowed.
    const secondId = await asBob.mutation(api.requests.requestBorrow, {
      toolId,
      startDate: day(8),
      endDate: day(10),
    });

    expect(await t.run(async (ctx) => ctx.db.get(secondId))).toMatchObject({
      status: "pending",
    });

    // Only pending requests can be declined, approved, or returned.
    await asAlice.mutation(api.requests.declineRequest, {
      requestId: firstId,
    });

    await expect(
      asAlice.mutation(api.requests.declineRequest, { requestId: firstId }),
    ).rejects.toThrow(/Only pending requests can be declined/);
    await expect(
      asAlice.mutation(api.requests.approveRequest, { requestId: firstId }),
    ).rejects.toThrow(/Only pending requests can be approved/);
    await expect(
      asAlice.mutation(api.requests.markReturned, { requestId: firstId }),
    ).rejects.toThrow(/Only approved requests can be marked returned/);

    // Declining leaves the tool available, so the declined window can be
    // requested again as long as it does not overlap an active request.
    expect(await t.run(async (ctx) => ctx.db.get(toolId))).toMatchObject({
      status: "available",
    });

    const retryId = await asBob.mutation(api.requests.requestBorrow, {
      toolId,
      startDate: day(3),
      endDate: day(7),
    });
    expect(await t.run(async (ctx) => ctx.db.get(retryId))).toMatchObject({
      status: "pending",
    });

    // Unavailable tools cannot be requested even outside active ranges.
    await asAlice.mutation(api.tools.update, {
      toolId,
      status: "unavailable",
    });
    await expect(
      asBob.mutation(api.requests.requestBorrow, {
        toolId,
        startDate: day(20),
        endDate: day(22),
      }),
    ).rejects.toThrow("This tool is not available to borrow");
  });

  test("admins can act on any request and read all loans", async () => {
    const { t, users } = await setup();
    const asAlice = t.withIdentity({ subject: "clerk_a" });
    const asBob = t.withIdentity({ subject: "clerk_b" });
    const asAdmin = t.withIdentity({ subject: "clerk_admin" });

    const toolId = await asAlice.mutation(api.tools.create, baseTool);
    const requestId = await asBob.mutation(api.requests.requestBorrow, {
      toolId,
      startDate: day(2),
      endDate: day(4),
    });

    // The admin is not the owner, so no normal incoming request is shown.
    expect(await asAdmin.query(api.requests.incomingRequests, {})).toEqual([]);

    await asAdmin.mutation(api.requests.approveRequest, { requestId });
    expect(await t.run(async (ctx) => ctx.db.get(requestId))).toMatchObject({
      status: "approved",
    });
    expect(await t.run(async (ctx) => ctx.db.get(toolId))).toMatchObject({
      status: "lent",
    });

    await asAdmin.mutation(api.requests.markReturned, { requestId });
    expect(await t.run(async (ctx) => ctx.db.get(requestId))).toMatchObject({
      status: "returned",
    });
    expect(await t.run(async (ctx) => ctx.db.get(toolId))).toMatchObject({
      status: "available",
    });

    const loans = await asAdmin.query(api.requests.adminLoans, {});
    expect(loans).toHaveLength(1);
    expect(loans[0]).toMatchObject({
      _id: requestId,
      status: "returned",
      ownerId: users.alice,
      borrowerId: users.bob,
    });
    expect(loans[0]?.tool?.name).toBe(baseTool.name);
    expect(loans[0]?.borrower?.name).toBe("Bob");
    expect(loans[0]?.owner?.name).toBe("Alice");

    await expect(
      asBob.query(api.requests.adminLoans, {}),
    ).rejects.toThrow("Admin access required");
  });
});
