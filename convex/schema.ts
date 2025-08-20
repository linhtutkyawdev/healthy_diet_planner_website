import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  dietPlans: defineTable({
    userId: v.id("users"),
    name: v.string(),
    description: v.string(),
    targetCalories: v.number(),
    targetProtein: v.number(),
    targetCarbs: v.number(),
    targetFat: v.number(),
    duration: v.number(), // days
    isActive: v.boolean(),
    waterIntake: v.number(), // New field for daily water intake in liters
  }).index("by_user", ["userId"]),

  meals: defineTable({
    userId: v.id("users"),
    dietPlanId: v.optional(v.id("dietPlans")),
    name: v.string(),
    type: v.union(v.literal("breakfast"), v.literal("lunch"), v.literal("dinner"), v.literal("snack")),
    date: v.string(), // YYYY-MM-DD format
    calories: v.number(),
    protein: v.number(),
    carbs: v.number(),
    fat: v.number(),
    ingredients: v.array(v.string()),
  }).index("by_user_and_date", ["userId", "date"])
    .index("by_diet_plan", ["dietPlanId"]),

  recipes: defineTable({
    userId: v.optional(v.id("users")), // null for system recipes
    name: v.string(),
    description: v.string(),
    ingredients: v.array(v.string()),
    instructions: v.array(v.string()),
    prepTime: v.number(), // minutes
    cookTime: v.number(), // minutes
    servings: v.number(),
    calories: v.number(),
    protein: v.number(),
    carbs: v.number(),
    fat: v.number(),
    tags: v.array(v.string()),
    difficulty: v.union(v.literal("easy"), v.literal("medium"), v.literal("hard")),
    isPublic: v.boolean(),
  }).index("by_user", ["userId"])
    .index("by_public", ["isPublic"])
    .searchIndex("search_recipes", {
      searchField: "name",
      filterFields: ["tags", "difficulty", "isPublic"]
    }),

  userProgress: defineTable({
    userId: v.id("users"),
    date: v.string(), // YYYY-MM-DD format
    weight: v.optional(v.number()),
    totalCalories: v.number(),
    totalProtein: v.number(),
    totalCarbs: v.number(),
    totalFat: v.number(),
    waterIntake: v.number(), // liters
    notes: v.optional(v.string()),
  }).index("by_user_and_date", ["userId", "date"]),

  shoppingLists: defineTable({
    userId: v.id("users"),
    name: v.string(),
    items: v.array(v.object({
      ingredient: v.string(),
      quantity: v.string(),
      category: v.string(),
      purchased: v.boolean(),
    })),
    dietPlanId: v.optional(v.id("dietPlans")),
    weekStartDate: v.string(), // YYYY-MM-DD format
  }).index("by_user", ["userId"]),

  userSettings: defineTable({
    userId: v.id("users"),
    darkMode: v.boolean(),
    units: v.union(v.literal("metric"), v.literal("imperial")),
    notifications: v.boolean(),
    weekStartsOn: v.union(v.literal("sunday"), v.literal("monday")),
    glassVolumeMl: v.number(), // Volume of one glass in milliliters
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
