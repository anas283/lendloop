import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    role: v.union(v.literal("admin"), v.literal("user")),
    trustedLender: v.boolean(),
  })
    .index("by_clerkId", { fields: ["clerkId"] })
    .index("by_email", { fields: ["email"] }),

  tools: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    category: v.string(),
    condition: v.string(),
    description: v.string(),
    status: v.union(
      v.literal("available"),
      v.literal("lent"),
      v.literal("unavailable"),
    ),
  })
    .index("by_owner", { fields: ["ownerId"] })
    .index("by_status", { fields: ["status"] }),

  requests: defineTable({
    toolId: v.id("tools"),
    ownerId: v.id("users"),
    borrowerId: v.id("users"),
    startDate: v.string(),
    endDate: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("declined"),
      v.literal("returned"),
    ),
    reminderSentAt: v.optional(v.number()),
  })
    .index("by_tool", { fields: ["toolId"] })
    .index("by_owner", { fields: ["ownerId"] })
    .index("by_borrower", { fields: ["borrowerId"] })
    .index("by_status", { fields: ["status"] }),
});
