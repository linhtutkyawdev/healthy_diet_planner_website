import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: { includePublic: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    
    if (!userId) {
      // Return only public recipes for unauthenticated users
      return await ctx.db
        .query("recipes")
        .withIndex("by_public", (q) => q.eq("isPublic", true))
        .collect();
    }

    const userRecipes = await ctx.db
      .query("recipes")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    if (args.includePublic) {
      const publicRecipes = await ctx.db
        .query("recipes")
        .withIndex("by_public", (q) => q.eq("isPublic", true))
        .collect();
      
      return [...userRecipes, ...publicRecipes];
    }

    return userRecipes;
  },
});

export const search = query({
  args: { 
    query: v.string(),
    tags: v.optional(v.array(v.string())),
    difficulty: v.optional(v.union(v.literal("easy"), v.literal("medium"), v.literal("hard"))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    
    let searchQuery = ctx.db
      .query("recipes")
      .withSearchIndex("search_recipes", (q) => q.search("name", args.query));

    if (args.difficulty) {
      searchQuery = searchQuery.filter((q) => q.eq(q.field("difficulty"), args.difficulty));
    }

    const results = await searchQuery.collect();

    // Filter by user ownership or public recipes
    return results.filter(recipe => 
      recipe.isPublic || (userId && recipe.userId === userId)
    );
  },
});

export const get = query({
  args: { id: v.id("recipes") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const recipe = await ctx.db.get(args.id);
    
    if (!recipe) return null;
    
    // Allow access to public recipes or user's own recipes
    if (recipe.isPublic || (userId && recipe.userId === userId)) {
      return recipe;
    }
    
    return null;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    ingredients: v.array(v.string()),
    instructions: v.array(v.string()),
    prepTime: v.number(),
    cookTime: v.number(),
    servings: v.number(),
    calories: v.number(),
    protein: v.number(),
    carbs: v.number(),
    fat: v.number(),
    tags: v.array(v.string()),
    difficulty: v.union(v.literal("easy"), v.literal("medium"), v.literal("hard")),
    isPublic: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db.insert("recipes", {
      userId,
      ...args,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("recipes"),
    name: v.string(),
    description: v.string(),
    ingredients: v.array(v.string()),
    instructions: v.array(v.string()),
    prepTime: v.number(),
    cookTime: v.number(),
    servings: v.number(),
    calories: v.number(),
    protein: v.number(),
    carbs: v.number(),
    fat: v.number(),
    tags: v.array(v.string()),
    difficulty: v.union(v.literal("easy"), v.literal("medium"), v.literal("hard")),
    isPublic: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const recipe = await ctx.db.get(args.id);
    if (!recipe || recipe.userId !== userId) {
      throw new Error("Recipe not found");
    }

    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("recipes") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const recipe = await ctx.db.get(args.id);
    if (!recipe || recipe.userId !== userId) {
      throw new Error("Recipe not found");
    }

    await ctx.db.delete(args.id);
  },
});

export const getSuggestions = query({
  args: { 
    targetCalories: v.optional(v.number()),
    mealType: v.optional(v.union(v.literal("breakfast"), v.literal("lunch"), v.literal("dinner"), v.literal("snack"))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    
    let recipes = await ctx.db
      .query("recipes")
      .withIndex("by_public", (q) => q.eq("isPublic", true))
      .collect();

    if (userId) {
      const userRecipes = await ctx.db
        .query("recipes")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect();
      recipes = [...recipes, ...userRecipes];
    }

    // Filter by target calories if provided
    if (args.targetCalories) {
      const calorieRange = args.targetCalories * 0.2; // 20% tolerance
      recipes = recipes.filter(recipe => 
        Math.abs(recipe.calories - args.targetCalories!) <= calorieRange
      );
    }

    // Shuffle and return up to 6 suggestions
    return recipes.sort(() => Math.random() - 0.5).slice(0, 6);
  },
});
