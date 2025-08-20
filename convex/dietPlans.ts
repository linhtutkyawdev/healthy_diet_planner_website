import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("dietPlans")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { id: v.id("dietPlans") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const plan = await ctx.db.get(args.id);
    if (!plan || plan.userId !== userId) return null;

    return plan;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    targetCalories: v.number(),
    targetProtein: v.number(),
    targetCarbs: v.number(),
    targetFat: v.number(),
    duration: v.number(),
    waterIntake: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Deactivate other plans
    const existingPlans = await ctx.db
      .query("dietPlans")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    for (const plan of existingPlans) {
      if (plan.isActive) {
        await ctx.db.patch(plan._id, { isActive: false });
      }
    }

    return await ctx.db.insert("dietPlans", {
      userId,
      ...args,
      isActive: true,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("dietPlans"),
    name: v.string(),
    description: v.string(),
    targetCalories: v.number(),
    targetProtein: v.number(),
    targetCarbs: v.number(),
    targetFat: v.number(),
    duration: v.number(),
    waterIntake: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const plan = await ctx.db.get(args.id);
    if (!plan || plan.userId !== userId) {
      throw new Error("Diet plan not found");
    }

    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("dietPlans") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const plan = await ctx.db.get(args.id);
    if (!plan || plan.userId !== userId) {
      throw new Error("Diet plan not found");
    }

    await ctx.db.delete(args.id);
  },
});

export const activate = mutation({
  args: { id: v.id("dietPlans") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const plan = await ctx.db.get(args.id);
    if (!plan || plan.userId !== userId) {
      throw new Error("Diet plan not found");
    }

    // Deactivate other plans
    const existingPlans = await ctx.db
      .query("dietPlans")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    for (const existingPlan of existingPlans) {
      if (existingPlan.isActive) {
        await ctx.db.patch(existingPlan._id, { isActive: false });
      }
    }

    await ctx.db.patch(args.id, { isActive: true });
  },
});

export const getActive = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const activePlan = await ctx.db
      .query("dietPlans")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .first();

    return activePlan;
  },
});
