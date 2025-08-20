import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { Dashboard } from "./components/Dashboard";
import { ThemeProvider } from "./components/ThemeProvider";
import { useState } from "react";

export default function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors">
        <Authenticated>
          <AuthenticatedApp />
        </Authenticated>
        <Unauthenticated>
          <UnauthenticatedApp />
        </Unauthenticated>
        <Toaster />
      </div>
    </ThemeProvider>
  );
}

function AuthenticatedApp() {
  return <Dashboard />;
}

function UnauthenticatedApp() {
  const [showFeatures, setShowFeatures] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm h-16 flex justify-between items-center border-b border-gray-200 dark:border-gray-700 shadow-sm px-4">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">🥗</span>
          </div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            HealthyEats
          </h2>
        </div>
        <button
          onClick={() => setShowFeatures(!showFeatures)}
          className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          Features
        </button>
      </header>
      
      <main className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-4xl mx-auto">
          {showFeatures ? (
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="space-y-6">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                  Your Personal Diet Planner
                </h1>
                <p className="text-xl text-gray-600 dark:text-gray-300">
                  Create custom diet plans, track meals, discover recipes, and achieve your health goals.
                </p>
                
                <div className="grid gap-4">
                  <FeatureCard 
                    icon="📊" 
                    title="Smart Dashboard" 
                    description="Track calories, nutrients, and progress with beautiful charts"
                  />
                  <FeatureCard 
                    icon="🍽️" 
                    title="Meal Planning" 
                    description="Create and manage personalized diet plans with CRUD operations"
                  />
                  <FeatureCard 
                    icon="📱" 
                    title="Recipe Discovery" 
                    description="Find healthy recipes with search and filtering"
                  />
                  <FeatureCard 
                    icon="🛒" 
                    title="Shopping Lists" 
                    description="Auto-generate shopping lists from your meal plans"
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-center">
                <div className="w-full max-w-md">
                  <SignInForm />
                  <button
                    onClick={() => setShowFeatures(false)}
                    className="mt-4 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    ← Back to sign in
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              <div className="text-center">
                <h1 className="text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-4">
                  HealthyEats
                </h1>
                <p className="text-xl text-gray-600 dark:text-gray-300">
                  Your journey to better health starts here
                </p>
              </div>

              <div className="w-full max-w-md mx-auto">
                <SignInForm />
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="flex items-start space-x-3 p-4 rounded-lg bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700">
      <span className="text-2xl">{icon}</span>
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">{description}</p>
      </div>
    </div>
  );
}
