import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const get = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const settings = await ctx.db
      .query("userSettings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    // Return default settings if none exist
    return settings || {
      darkMode: false,
      units: "metric" as const,
      notifications: true,
      weekStartsOn: "monday" as const,
      glassVolumeMl: 250, // Default value
    };
  },
});

export const update = mutation({
  args: {
    darkMode: v.optional(v.boolean()),
    units: v.optional(v.union(v.literal("metric"), v.literal("imperial"))),
    notifications: v.optional(v.boolean()),
    weekStartsOn: v.optional(v.union(v.literal("sunday"), v.literal("monday"))),
    glassVolumeMl: v.optional(v.number()), // New optional argument
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existingSettings = await ctx.db
      .query("userSettings")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (existingSettings) {
      await ctx.db.patch(existingSettings._id, args);
    } else {
      await ctx.db.insert("userSettings", {
        userId,
        darkMode: args.darkMode ?? false,
        units: args.units ?? "metric",
        notifications: args.notifications ?? true,
        weekStartsOn: args.weekStartsOn ?? "monday",
        glassVolumeMl: args.glassVolumeMl ?? 250, // Default value
      });
    }
  },
});
