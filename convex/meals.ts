import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const listByDate = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("meals")
      .withIndex("by_user_and_date", (q) => q.eq("userId", userId).eq("date", args.date))
      .collect();
  },
});

export const listByDateRange = query({
  args: { startDate: v.string(), endDate: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("meals")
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

export const create = mutation({
  args: {
    name: v.string(),
    type: v.union(v.literal("breakfast"), v.literal("lunch"), v.literal("dinner"), v.literal("snack")),
    date: v.string(),
    calories: v.number(),
    protein: v.number(),
    carbs: v.number(),
    fat: v.number(),
    ingredients: v.array(v.string()),
    dietPlanId: v.optional(v.id("dietPlans")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const mealId = await ctx.db.insert("meals", {
      userId,
      ...args,
    });

    // Update daily progress
    await updateDailyProgress(ctx, userId, args.date);

    return mealId;
  },
});

export const update = mutation({
  args: {
    id: v.id("meals"),
    name: v.string(),
    type: v.union(v.literal("breakfast"), v.literal("lunch"), v.literal("dinner"), v.literal("snack")),
    calories: v.number(),
    protein: v.number(),
    carbs: v.number(),
    fat: v.number(),
    ingredients: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const meal = await ctx.db.get(args.id);
    if (!meal || meal.userId !== userId) {
      throw new Error("Meal not found");
    }

    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);

    // Update daily progress
    await updateDailyProgress(ctx, userId, meal.date);
  },
});

export const remove = mutation({
  args: { id: v.id("meals") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const meal = await ctx.db.get(args.id);
    if (!meal || meal.userId !== userId) {
      throw new Error("Meal not found");
    }

    await ctx.db.delete(args.id);

    // Update daily progress
    await updateDailyProgress(ctx, userId, meal.date);
  },
});

async function updateDailyProgress(ctx: any, userId: string, date: string) {
  const meals = await ctx.db
    .query("meals")
    .withIndex("by_user_and_date", (q: any) => q.eq("userId", userId).eq("date", date))
    .collect();

  const totals = meals.reduce(
    (acc: any, meal: any) => ({
      totalCalories: acc.totalCalories + meal.calories,
      totalProtein: acc.totalProtein + meal.protein,
      totalCarbs: acc.totalCarbs + meal.carbs,
      totalFat: acc.totalFat + meal.fat,
    }),
    { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 }
  );

  const existingProgress = await ctx.db
    .query("userProgress")
    .withIndex("by_user_and_date", (q: any) => q.eq("userId", userId).eq("date", date))
    .first();

  if (existingProgress) {
    await ctx.db.patch(existingProgress._id, totals);
  } else {
    await ctx.db.insert("userProgress", {
      userId,
      date,
      ...totals,
    });
  }
}
