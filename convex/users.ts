import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { requireAdmin } from "./lib/auth";

/**
 * Upsert the signed-in Clerk user into the users table.
 * Existing role and trustedLender values are preserved.
 */
export const store = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Called users.store without authentication");
    }

    const email = identity.email;
    if (!email) {
      throw new Error("Authenticated identity is missing an email address");
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        email,
        ...(identity.name ? { name: identity.name } : {}),
      });
      return existing._id;
    }

    return await ctx.db.insert("users", {
      clerkId: identity.subject,
      email,
      ...(identity.name ? { name: identity.name } : {}),
      role: "user",
      trustedLender: false,
    });
  },
});

/** Return the signed-in user's row, or null when signed out / not synced yet. */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    return await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
  },
});

/** Promote a user to admin by email. Intended for CLI/dashboard use. */
export const makeAdmin = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();

    if (!user) {
      throw new Error(`No user found with email ${args.email}`);
    }

    await ctx.db.patch(user._id, { role: "admin" });
    return user._id;
  },
});

/** Admin list of all users, without Clerk identifiers. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const users = await ctx.db.query("users").order("desc").take(200);

    return users.map((user) => ({
      _id: user._id,
      _creationTime: user._creationTime,
      email: user.email,
      name: user.name ?? null,
      role: user.role,
      trustedLender: user.trustedLender,
    }));
  },
});

/** Admin-only toggle for a user's trusted-lender flag. */
export const markTrustedLender = mutation({
  args: {
    userId: v.id("users"),
    trustedLender: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const user = await ctx.db.get("users", args.userId);
    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.patch(user._id, { trustedLender: args.trustedLender });
    return null;
  },
});
