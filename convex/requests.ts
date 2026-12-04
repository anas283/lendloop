import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import type { QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { requireAdmin, requireUser } from "./lib/auth";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

/** Ensure a value is a real calendar date in YYYY-MM-DD form. */
function cleanDate(value: string, field: string) {
  const trimmed = value.trim();
  if (!DATE_PATTERN.test(trimmed)) {
    throw new Error(`${field} must use YYYY-MM-DD format`);
  }

  const parsed = new Date(`${trimmed}T00:00:00.000Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== trimmed
  ) {
    throw new Error(`${field} must be a valid calendar date`);
  }

  return trimmed;
}

/** True when two inclusive date ranges share at least one day. */
function rangesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
) {
  return startA <= endB && startB <= endA;
}

function assertOwnerOrAdmin(
  user: Doc<"users">,
  tool: Doc<"tools">,
  action: string,
) {
  if (tool.ownerId !== user._id && user.role !== "admin") {
    throw new Error(`Only the owner or an admin can ${action}`);
  }
}

async function requestView(ctx: QueryCtx, request: Doc<"requests">) {
  const [tool, owner, borrower] = await Promise.all([
    ctx.db.get("tools", request.toolId),
    ctx.db.get("users", request.ownerId),
    ctx.db.get("users", request.borrowerId),
  ]);

  return {
    _id: request._id,
    _creationTime: request._creationTime,
    toolId: request.toolId,
    ownerId: request.ownerId,
    borrowerId: request.borrowerId,
    startDate: request.startDate,
    endDate: request.endDate,
    status: request.status,
    tool: tool
      ? {
          _id: tool._id,
          name: tool.name,
          category: tool.category,
          condition: tool.condition,
          status: tool.status,
        }
      : null,
    owner: owner
      ? { _id: owner._id, name: owner.name ?? null, email: owner.email }
      : null,
    borrower: borrower
      ? {
          _id: borrower._id,
          name: borrower.name ?? null,
          email: borrower.email,
        }
      : null,
  };
}

async function requestViews(ctx: QueryCtx, requests: Doc<"requests">[]) {
  return await Promise.all(
    requests.map((request) => requestView(ctx, request)),
  );
}

/** Ask to borrow an available tool for an inclusive date range. */
export const requestBorrow = mutation({
  args: {
    toolId: v.id("tools"),
    startDate: v.string(),
    endDate: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const tool = await ctx.db.get("tools", args.toolId);

    if (!tool) {
      throw new Error("Tool not found");
    }

    if (tool.ownerId === user._id) {
      throw new Error("You cannot request your own tool");
    }

    if (tool.status !== "available") {
      throw new Error("This tool is not available to borrow");
    }

    const startDate = cleanDate(args.startDate, "Start date");
    const endDate = cleanDate(args.endDate, "End date");

    if (startDate >= endDate) {
      throw new Error("Start date must be before end date");
    }

    if (startDate < todayUtc()) {
      throw new Error("Start date cannot be in the past");
    }

    const existing = await ctx.db
      .query("requests")
      .withIndex("by_tool", (q) => q.eq("toolId", args.toolId))
      .take(200);

    const hasConflict = existing.some(
      (request) =>
        (request.status === "pending" || request.status === "approved") &&
        rangesOverlap(startDate, endDate, request.startDate, request.endDate),
    );

    if (hasConflict) {
      throw new Error(
        "This tool already has a pending or approved request in that date range",
      );
    }

    return await ctx.db.insert("requests", {
      toolId: args.toolId,
      ownerId: tool.ownerId,
      borrowerId: user._id,
      startDate,
      endDate,
      status: "pending",
    });
  },
});

/** Approve a pending request and mark its tool as lent. */
export const approveRequest = mutation({
  args: { requestId: v.id("requests") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const request = await ctx.db.get("requests", args.requestId);

    if (!request) {
      throw new Error("Request not found");
    }

    const tool = await ctx.db.get("tools", request.toolId);
    if (!tool) {
      throw new Error("Tool not found");
    }

    assertOwnerOrAdmin(user, tool, "approve this request");

    if (request.status !== "pending") {
      throw new Error(
        `Only pending requests can be approved (current status: ${request.status})`,
      );
    }

    await ctx.db.patch("requests", request._id, { status: "approved" });
    await ctx.db.patch("tools", tool._id, { status: "lent" });
    return null;
  },
});

/** Decline a pending request. The tool stays available. */
export const declineRequest = mutation({
  args: { requestId: v.id("requests") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const request = await ctx.db.get("requests", args.requestId);

    if (!request) {
      throw new Error("Request not found");
    }

    const tool = await ctx.db.get("tools", request.toolId);
    if (!tool) {
      throw new Error("Tool not found");
    }

    assertOwnerOrAdmin(user, tool, "decline this request");

    if (request.status !== "pending") {
      throw new Error(
        `Only pending requests can be declined (current status: ${request.status})`,
      );
    }

    await ctx.db.patch("requests", request._id, { status: "declined" });
    return null;
  },
});

/** Close an approved loan and make the tool available again. */
export const markReturned = mutation({
  args: { requestId: v.id("requests") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const request = await ctx.db.get("requests", args.requestId);

    if (!request) {
      throw new Error("Request not found");
    }

    const tool = await ctx.db.get("tools", request.toolId);
    if (!tool) {
      throw new Error("Tool not found");
    }

    assertOwnerOrAdmin(user, tool, "mark this request returned");

    if (request.status !== "approved") {
      throw new Error(
        `Only approved requests can be marked returned (current status: ${request.status})`,
      );
    }

    await ctx.db.patch("requests", request._id, { status: "returned" });
    await ctx.db.patch("tools", tool._id, { status: "available" });
    return null;
  },
});

/** Requests the signed-in user has made as a borrower. */
export const myRequests = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);

    const requests = await ctx.db
      .query("requests")
      .withIndex("by_borrower", (q) => q.eq("borrowerId", user._id))
      .order("desc")
      .take(100);

    return await requestViews(ctx, requests);
  },
});

/** Requests for tools owned by the signed-in user. */
export const incomingRequests = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);

    const requests = await ctx.db
      .query("requests")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .order("desc")
      .take(100);

    return await requestViews(ctx, requests);
  },
});

/** Admin view of every request with tool, borrower, and owner details. */
export const adminLoans = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const requests = await ctx.db.query("requests").order("desc").take(100);
    return await requestViews(ctx, requests);
  },
});
