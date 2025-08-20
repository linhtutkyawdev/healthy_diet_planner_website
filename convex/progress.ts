import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getByDate = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    return await ctx.db
      .query("userProgress")
      .withIndex("by_user_and_date", (q) => q.eq("userId", userId).eq("date", args.date))
      .first();
  },
});

export const getByDateRange = query({
  args: { startDate: v.string(), endDate: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("userProgress")
      .withIndex("by_user_and_date", (q) => q.eq("userId", userId))
      .filter((q) => 
        q.and(
          q.gte(q.field("date"), args.startDate),
          q.lte(q.field("date"), args.endDate)
        )
      )
      .collect();
  },
});

export const updateWeight = mutation({
  args: { 
    date: v.string(),
    weight: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existingProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user_and_date", (q) => q.eq("userId", userId).eq("date", args.date))
      .first();

    if (existingProgress) {
      await ctx.db.patch(existingProgress._id, { weight: args.weight });
    } else {
      await ctx.db.insert("userProgress", {
        userId,
        date: args.date,
        weight: args.weight,
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        waterIntake: 0, // Initialize waterIntake to 0
      });
    }
  },
});

export const updateWaterIntake = mutation({
  args: { 
    date: v.string(),
    waterIntake: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existingProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user_and_date", (q) => q.eq("userId", userId).eq("date", args.date))
      .first();

    if (existingProgress) {
      await ctx.db.patch(existingProgress._id, { waterIntake: args.waterIntake });
    } else {
      await ctx.db.insert("userProgress", {
        userId,
        date: args.date,
        waterIntake: args.waterIntake,
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
      });
    }
  },
});

export const addNotes = mutation({
  args: { 
    date: v.string(),
    notes: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existingProgress = await ctx.db
      .query("userProgress")
      .withIndex("by_user_and_date", (q) => q.eq("userId", userId).eq("date", args.date))
      .first();

    if (existingProgress) {
      await ctx.db.patch(existingProgress._id, { notes: args.notes });
    } else {
      await ctx.db.insert("userProgress", {
        userId,
        date: args.date,
        notes: args.notes,
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        waterIntake: 0, // Initialize waterIntake to 0
      });
    }
  },
});
