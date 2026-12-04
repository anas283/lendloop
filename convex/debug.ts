import { query } from "./_generated/server";

// Temporary debugging query: returns the Clerk identity Convex validated.
export const whoami = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.auth.getUserIdentity();
  },
});
