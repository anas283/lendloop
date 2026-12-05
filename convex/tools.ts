import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin, requireUser } from "./lib/auth";

const toolStatus = v.union(
  v.literal("available"),
  v.literal("lent"),
  v.literal("unavailable"),
);

function cleanText(value: string, field: string, maxLength: number) {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error(`${field} is required`);
  }
  if (trimmed.length > maxLength) {
    throw new Error(`${field} must be ${maxLength} characters or fewer`);
  }
  return trimmed;
}

const cleanName = (value: string) => cleanText(value, "Name", 120);
const cleanCategory = (value: string) => cleanText(value, "Category", 60);
const cleanCondition = (value: string) => cleanText(value, "Condition", 60);
const cleanDescription = (value: string) =>
  cleanText(value, "Description", 2000);

/** Public listing: only available tools, without owner or description fields. */
export const listPublic = query({
  args: { category: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const category = args.category?.trim().toLowerCase();

    // Convex indexes support equality, not substring search. Read a bounded
    // window and match case-insensitively in memory so "gar", "Garden", and
    // "GARDEN" all find "Garden".
    const tools = await ctx.db
      .query("tools")
      .withIndex("by_status", (q) => q.eq("status", "available"))
      .order("desc")
      .take(category ? 500 : 100);

    const matches = category
      ? tools.filter((tool) => tool.category.toLowerCase().includes(category))
      : tools;

    return matches.slice(0, 100).map((tool) => ({
      _id: tool._id,
      name: tool.name,
      category: tool.category,
      condition: tool.condition,
      status: tool.status,
    }));
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    category: v.string(),
    condition: v.string(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    return await ctx.db.insert("tools", {
      ownerId: user._id,
      name: cleanName(args.name),
      category: cleanCategory(args.category),
      condition: cleanCondition(args.condition),
      description: cleanDescription(args.description),
      status: "available",
    });
  },
});

export const update = mutation({
  args: {
    toolId: v.id("tools"),
    name: v.optional(v.string()),
    category: v.optional(v.string()),
    condition: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(toolStatus),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const tool = await ctx.db.get("tools", args.toolId);

    if (!tool) {
      throw new Error("Tool not found");
    }

    if (tool.ownerId !== user._id && user.role !== "admin") {
      throw new Error("Only the owner or an admin can edit this tool");
    }

    const patch: {
      name?: string;
      category?: string;
      condition?: string;
      description?: string;
      status?: "available" | "lent" | "unavailable";
    } = {};

    if (args.name !== undefined) patch.name = cleanName(args.name);
    if (args.category !== undefined) patch.category = cleanCategory(args.category);
    if (args.condition !== undefined) {
      patch.condition = cleanCondition(args.condition);
    }
    if (args.description !== undefined) {
      patch.description = cleanDescription(args.description);
    }
    if (args.status !== undefined) patch.status = args.status;

    if (Object.keys(patch).length === 0) {
      throw new Error("No changes provided");
    }

    await ctx.db.patch("tools", args.toolId, patch);
    return null;
  },
});

export const remove = mutation({
  args: { toolId: v.id("tools") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const tool = await ctx.db.get("tools", args.toolId);

    if (!tool) {
      throw new Error("Tool not found");
    }

    if (tool.ownerId !== user._id && user.role !== "admin") {
      throw new Error("Only the owner or an admin can delete this tool");
    }

    await ctx.db.delete("tools", args.toolId);
    return null;
  },
});

export const myListings = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);

    return await ctx.db
      .query("tools")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .order("desc")
      .take(100);
  },
});

/** Admin view of every tool, including its owner's email. */
export const adminListings = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const tools = await ctx.db.query("tools").order("desc").take(200);

    return await Promise.all(
      tools.map(async (tool) => {
        const owner = await ctx.db.get("users", tool.ownerId);

        return {
          _id: tool._id,
          _creationTime: tool._creationTime,
          ownerId: tool.ownerId,
          name: tool.name,
          category: tool.category,
          condition: tool.condition,
          description: tool.description,
          status: tool.status,
          ownerEmail: owner?.email ?? null,
          ownerName: owner?.name ?? null,
        };
      }),
    );
  },
});

/** Admin override: delete any tool regardless of owner. */
export const removeAnyTool = mutation({
  args: { toolId: v.id("tools") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const tool = await ctx.db.get("tools", args.toolId);
    if (!tool) {
      throw new Error("Tool not found");
    }

    await ctx.db.delete("tools", args.toolId);
    return null;
  },
});
