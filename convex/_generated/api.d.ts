/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as auth from "../auth.js";
import type * as dietPlans from "../dietPlans.js";
import type * as http from "../http.js";
import type * as meals from "../meals.js";
import type * as progress from "../progress.js";
import type * as recipes from "../recipes.js";
import type * as router from "../router.js";
import type * as settings from "../settings.js";
import type * as shoppingLists from "../shoppingLists.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  dietPlans: typeof dietPlans;
  http: typeof http;
  meals: typeof meals;
  progress: typeof progress;
  recipes: typeof recipes;
  router: typeof router;
  settings: typeof settings;
  shoppingLists: typeof shoppingLists;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
