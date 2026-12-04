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

describe("admin", () => {
  test("a normal user calling admin functions directly gets Forbidden", async () => {
    const { t, users } = await setup();
    const asAlice = t.withIdentity({ subject: "clerk_a" });
    const asBob = t.withIdentity({ subject: "clerk_b" });

    const toolId = await asAlice.mutation(api.tools.create, baseTool);

    await expect(
      asBob.mutation(api.tools.removeAnyTool, { toolId }),
    ).rejects.toThrow("Forbidden");

    await expect(
      asBob.mutation(api.users.markTrustedLender, {
        userId: users.bob,
        trustedLender: true,
      }),
    ).rejects.toThrow("Forbidden");

    await expect(
      asBob.query(api.tools.adminListings, {}),
    ).rejects.toThrow("Forbidden");

    await expect(asBob.query(api.users.list, {})).rejects.toThrow("Forbidden");

    await expect(
      asBob.query(api.requests.adminLoans, {}),
    ).rejects.toThrow("Forbidden");

    // The failed calls changed nothing.
    expect(await t.run(async (ctx) => ctx.db.get(toolId))).not.toBeNull();
    expect(await t.run(async (ctx) => ctx.db.get(users.bob))).toMatchObject({
      trustedLender: false,
    });
  });

  test("an admin can list, remove, toggle trusted lenders, and read all loans", async () => {
    const { t, users } = await setup();
    const asAlice = t.withIdentity({ subject: "clerk_a" });
    const asBob = t.withIdentity({ subject: "clerk_b" });
    const asAdmin = t.withIdentity({ subject: "clerk_admin" });

    const drillId = await asAlice.mutation(api.tools.create, baseTool);
    const hoseId = await asBob.mutation(api.tools.create, {
      ...baseTool,
      name: "Garden hose",
      category: "Garden",
    });

    const requestId = await asBob.mutation(api.requests.requestBorrow, {
      toolId: drillId,
      startDate: day(2),
      endDate: day(4),
    });

    const listings = await asAdmin.query(api.tools.adminListings, {});
    expect(listings).toHaveLength(2);

    const drill = listings.find((tool) => tool._id === drillId);
    expect(drill).toMatchObject({
      name: "Cordless drill",
      ownerEmail: "alice@example.com",
      ownerName: "Alice",
      status: "available",
    });

    const allUsers = await asAdmin.query(api.users.list, {});
    expect(allUsers.map((user) => user.email).sort()).toEqual([
      "admin@example.com",
      "alice@example.com",
      "bob@example.com",
    ]);

    const bobRow = allUsers.find((user) => user._id === users.bob);
    expect(bobRow).toMatchObject({
      name: "Bob",
      role: "user",
      trustedLender: false,
    });

    await asAdmin.mutation(api.users.markTrustedLender, {
      userId: users.bob,
      trustedLender: true,
    });
    expect(await t.run(async (ctx) => ctx.db.get(users.bob))).toMatchObject({
      trustedLender: true,
    });

    await asAdmin.mutation(api.users.markTrustedLender, {
      userId: users.bob,
      trustedLender: false,
    });
    expect(await t.run(async (ctx) => ctx.db.get(users.bob))).toMatchObject({
      trustedLender: false,
    });

    const loans = await asAdmin.query(api.requests.adminLoans, {});
    expect(loans).toHaveLength(1);
    expect(loans[0]).toMatchObject({
      _id: requestId,
      status: "pending",
      ownerId: users.alice,
      borrowerId: users.bob,
    });
    expect(loans[0]?.tool?.name).toBe(baseTool.name);
    expect(loans[0]?.owner?.email).toBe("alice@example.com");
    expect(loans[0]?.borrower?.email).toBe("bob@example.com");

    await asAdmin.mutation(api.tools.removeAnyTool, { toolId: drillId });
    expect(await t.run(async (ctx) => ctx.db.get(drillId))).toBeNull();

    const remaining = await asAdmin.query(api.tools.adminListings, {});
    expect(remaining.map((tool) => tool._id)).toEqual([hoseId]);
  });
});
