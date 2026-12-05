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

    return { alice, bob };
  });

  return { t, users };
}

describe("tools", () => {
  test("public listing only returns available tools without owner or description", async () => {
    const { t } = await setup();
    const asAlice = t.withIdentity({ subject: "clerk_a" });

    const drillId = await asAlice.mutation(api.tools.create, baseTool);
    const hoseId = await asAlice.mutation(api.tools.create, {
      ...baseTool,
      name: "Garden hose",
      category: "Garden",
    });

    await asAlice.mutation(api.tools.update, {
      toolId: drillId,
      status: "lent",
    });

    const available = await t.query(api.tools.listPublic, {});
    expect(available).toEqual([
      {
        _id: hoseId,
        name: "Garden hose",
        category: "Garden",
        condition: "Good",
        status: "available",
      },
    ]);
    expect(available[0]).not.toHaveProperty("ownerId");
    expect(available[0]).not.toHaveProperty("description");

    const garden = await t.query(api.tools.listPublic, {
      category: "Garden",
    });
    expect(garden.map((tool) => tool.name)).toEqual(["Garden hose"]);

    const lowerCase = await t.query(api.tools.listPublic, {
      category: "garden",
    });
    expect(lowerCase.map((tool) => tool.name)).toEqual(["Garden hose"]);

    const upperCase = await t.query(api.tools.listPublic, {
      category: "GARDEN",
    });
    expect(upperCase.map((tool) => tool.name)).toEqual(["Garden hose"]);

    const partial = await t.query(api.tools.listPublic, {
      category: "ard",
    });
    expect(partial.map((tool) => tool.name)).toEqual(["Garden hose"]);

    const noMatch = await t.query(api.tools.listPublic, {
      category: "Kitchen",
    });
    expect(noMatch).toEqual([]);
  });

  test("B cannot edit or delete A's tool even when calling mutations directly", async () => {
    const { t, users } = await setup();
    const asAlice = t.withIdentity({ subject: "clerk_a" });
    const asBob = t.withIdentity({ subject: "clerk_b" });

    const toolId = await asAlice.mutation(api.tools.create, baseTool);

    await expect(
      asBob.mutation(api.tools.update, {
        toolId,
        name: "Bob's drill",
      }),
    ).rejects.toThrow(/Only the owner or an admin can edit this tool/);

    await expect(
      asBob.mutation(api.tools.remove, { toolId }),
    ).rejects.toThrow(/Only the owner or an admin can delete this tool/);

    const stored = await t.run(async (ctx) => ctx.db.get(toolId));
    expect(stored?.name).toBe(baseTool.name);
    expect(stored?.ownerId).toBe(users.alice);

    const bobListings = await asBob.query(api.tools.myListings, {});
    expect(bobListings).toHaveLength(0);
  });

  test("the owner can edit and delete their own tool", async () => {
    const { t, users } = await setup();
    const asAlice = t.withIdentity({ subject: "clerk_a" });

    const toolId = await asAlice.mutation(api.tools.create, baseTool);

    await asAlice.mutation(api.tools.update, {
      toolId,
      name: "Renamed drill",
    });

    const listings = await asAlice.query(api.tools.myListings, {});
    expect(listings).toHaveLength(1);
    expect(listings[0]?.name).toBe("Renamed drill");
    expect(listings[0]?.ownerId).toBe(users.alice);

    await asAlice.mutation(api.tools.remove, { toolId });
    expect(await asAlice.query(api.tools.myListings, {})).toEqual([]);
  });

  test("anonymous users cannot create tools", async () => {
    const { t } = await setup();

    await expect(
      t.mutation(api.tools.create, baseTool),
    ).rejects.toThrow("Not authenticated");
  });
});
