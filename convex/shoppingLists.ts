import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("shoppingLists")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { id: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const list = await ctx.db.get(args.id);
    if (!list || list.userId !== userId) return null;

    return list;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    items: v.array(v.object({
      ingredient: v.string(),
      quantity: v.string(),
      category: v.string(),
      purchased: v.boolean(),
    })),
    dietPlanId: v.optional(v.id("dietPlans")),
    weekStartDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db.insert("shoppingLists", {
      userId,
      ...args,
      weekStartDate: args.weekStartDate || new Date().toISOString().split('T')[0],
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("shoppingLists"),
    name: v.string(),
    items: v.array(v.object({
      ingredient: v.string(),
      quantity: v.string(),
      category: v.string(),
      purchased: v.boolean(),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const list = await ctx.db.get(args.id);
    if (!list || list.userId !== userId) {
      throw new Error("Shopping list not found");
    }

    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("shoppingLists") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const list = await ctx.db.get(args.id);
    if (!list || list.userId !== userId) {
      throw new Error("Shopping list not found");
    }

    await ctx.db.delete(args.id);
  },
});

export const generateFromDietPlan = mutation({
  args: { 
    dietPlanId: v.id("dietPlans"),
    weekStartDate: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const dietPlan = await ctx.db.get(args.dietPlanId);
    if (!dietPlan || dietPlan.userId !== userId) {
      throw new Error("Diet plan not found");
    }

    // Get meals for the week
    const weekEndDate = new Date(args.weekStartDate);
    weekEndDate.setDate(weekEndDate.getDate() + 6);
    
    const meals = await ctx.db
      .query("meals")
      .withIndex("by_diet_plan", (q) => q.eq("dietPlanId", args.dietPlanId))
      .filter((q) => 
        q.and(
          q.gte(q.field("date"), args.weekStartDate),
          q.lte(q.field("date"), weekEndDate.toISOString().split('T')[0])
        )
      )
      .collect();

    // Aggregate ingredients
    const ingredientMap = new Map<string, { quantity: string, category: string }>();
    
    meals.forEach(meal => {
      meal.ingredients.forEach(ingredient => {
        const category = categorizeIngredient(ingredient);
        if (ingredientMap.has(ingredient)) {
          // For simplicity, we'll just mark as "multiple" if already exists
          ingredientMap.set(ingredient, { 
            quantity: "As needed", 
            category 
          });
        } else {
          ingredientMap.set(ingredient, { 
            quantity: "1 serving", 
            category 
          });
        }
      });
    });

    const items = Array.from(ingredientMap.entries()).map(([ingredient, data]) => ({
      ingredient,
      quantity: data.quantity,
      category: data.category,
      purchased: false,
    }));

    return await ctx.db.insert("shoppingLists", {
      userId,
      name: `Shopping List - Week of ${args.weekStartDate}`,
      items,
      dietPlanId: args.dietPlanId,
      weekStartDate: args.weekStartDate,
    });
  },
});

function categorizeIngredient(ingredient: string): string {
  const lower = ingredient.toLowerCase();
  
  if (lower.includes('chicken') || lower.includes('beef') || lower.includes('pork') || 
      lower.includes('fish') || lower.includes('salmon') || lower.includes('tuna')) {
    return 'Meat & Seafood';
  }
  
  if (lower.includes('apple') || lower.includes('banana') || lower.includes('orange') ||
      lower.includes('berry') || lower.includes('grape') || lower.includes('fruit')) {
    return 'Fruits';
  }
  
  if (lower.includes('lettuce') || lower.includes('spinach') || lower.includes('carrot') ||
      lower.includes('broccoli') || lower.includes('tomato') || lower.includes('vegetable')) {
    return 'Vegetables';
  }
  
  if (lower.includes('milk') || lower.includes('cheese') || lower.includes('yogurt') ||
      lower.includes('butter') || lower.includes('cream')) {
    return 'Dairy';
  }
  
  if (lower.includes('bread') || lower.includes('rice') || lower.includes('pasta') ||
      lower.includes('cereal') || lower.includes('oats')) {
    return 'Grains';
  }
  
  return 'Other';
}
