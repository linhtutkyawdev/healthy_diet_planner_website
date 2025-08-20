import React, { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { SignOutButton } from '../SignOutButton';
import { DietPlans } from './DietPlans';
import { MealTracker } from './MealTracker';
import { Recipes } from './Recipes';
import { Progress } from './Progress';
import { ShoppingLists } from './ShoppingLists';
import { toast } from 'sonner';

type Tab = 'dashboard' | 'diet-plans' | 'meals' | 'recipes' | 'progress' | 'shopping';

export function Dashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const activePlan = useQuery(api.dietPlans.getActive);
  const todayProgress = useQuery(api.progress.getByDate, {
    date: new Date().toISOString().split('T')[0]
  });

  const tabs = [
    { id: 'dashboard' as Tab, name: 'Dashboard', icon: '📊' },
    { id: 'diet-plans' as Tab, name: 'Diet Plans', icon: '📋' },
    { id: 'meals' as Tab, name: 'Meals', icon: '🍽️' },
    { id: 'recipes' as Tab, name: 'Recipes', icon: '👨‍🍳' },
    { id: 'progress' as Tab, name: 'Progress', icon: '📈' },
    { id: 'shopping' as Tab, name: 'Shopping', icon: '🛒' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">🥗</span>
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                HealthyEats
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {loggedInUser?.email}
              </span>
              <SignOutButton />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <nav className="flex space-x-1 mb-8 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'dashboard' && (
            <DashboardOverview
              activePlan={activePlan}
              todayProgress={todayProgress}
              setActiveTab={setActiveTab}
            />
          )}
          {activeTab === 'diet-plans' && <DietPlans />}
          {activeTab === 'meals' && <MealTracker />}
          {activeTab === 'recipes' && <Recipes />}
          {activeTab === 'progress' && <Progress />}
          {activeTab === 'shopping' && <ShoppingLists />}
        </div>
      </div>
    </div>
  );
}

function DashboardOverview({ activePlan, todayProgress, setActiveTab }: {
  activePlan: any;
  todayProgress: any;
  setActiveTab: (tab: Tab) => void;
}) {
  const [showMealForm, setShowMealForm] = useState(false);
  const [showWaterForm, setShowWaterForm] = useState(false);
  const [showNotesForm, setShowNotesForm] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const todayMeals = useQuery(api.meals.listByDate, { date: today });
  const recipes = useQuery(api.recipes.list, { includePublic: true });
  const createMeal = useMutation(api.meals.create);
  const updateWaterIntake = useMutation(api.progress.updateWaterIntake);
  const addNotes = useMutation(api.progress.addNotes);
  const userSettings = useQuery(api.settings.get);

  const handleMealSubmit = async (formData: any) => {
    try {
      await createMeal({ ...formData, date: today });
      toast.success('Meal logged successfully!');
      setShowMealForm(false);
    } catch (error) {
      toast.error('Failed to log meal');
    }
  };

  const handleWaterUpdate = async (waterIntake: number) => {
    try {
      await updateWaterIntake({ date: today, waterIntake });
      toast.success('Water intake updated!');
      setShowWaterForm(false);
    } catch (error) {
      toast.error('Failed to update water intake');
    }
  };

  const handleNotesUpdate = async (notes: string) => {
    try {
      await addNotes({ date: today, notes });
      toast.success('Notes updated!');
      setShowNotesForm(false);
    } catch (error) {
      toast.error('Failed to update notes');
    }
  };

  const glassVolumeMl = userSettings?.glassVolumeMl || 250; // Default to 250ml if not set

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Welcome back!</h2>
        <p className="text-green-100">
          {activePlan 
            ? `You're following the "${activePlan.name}" plan` 
            : "Ready to start your healthy journey?"
          }
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <QuickActionButton
          icon="🍽️"
          title="Log Meal"
          description="Add today's meal"
          bgColor="green"
          onClick={() => setShowMealForm(true)}
        />
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <button
            onClick={() => setShowWaterForm(true)}
            className="flex items-center space-x-3 text-left flex-grow"
          >
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
              <span className="text-blue-600 dark:text-blue-400 text-xl">💧</span>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">Water Intake</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {todayProgress?.waterIntake || 0} L today
              </p>
            </div>
          </button>
          <button
            onClick={async () => {
              try {
                const currentWaterInLiters = todayProgress?.waterIntake || 0;
                const currentWaterInMl = currentWaterInLiters * 1000;
                const currentGlasses = currentWaterInMl / glassVolumeMl;
                const newWaterInLiters = ((currentGlasses + 1) * glassVolumeMl) / 1000;

                await updateWaterIntake({
                  date: today,
                  waterIntake: newWaterInLiters
                });
                toast.success(`Added ${glassVolumeMl / 1000} liters of water!`);
              } catch (error) {
                toast.error('Failed to add water');
              }
            }}
            className="p-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold text-xl ml-4"
            title={`Add ${glassVolumeMl / 1000} liters`}
          >
            +
          </button>
        </div>
        <QuickActionButton
          icon="📝"
          title="Daily Notes"
          description={todayProgress?.notes ? 'Edit notes' : 'Add notes'}
          bgColor="purple"
          onClick={() => setShowNotesForm(true)}
        />
        <QuickActionButton
          icon="🛒"
          title="Go Shopping"
          description="View your shopping list"
          bgColor="orange"
          onClick={() => setActiveTab('shopping')}
        />
        <QuickActionButton
          icon="👨‍🍳"
          title="Add Recipe"
          description="Create a new recipe"
          bgColor="yellow"
          onClick={() => setActiveTab('recipes')}
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        <StatCard
          title="Calories"
          value={todayProgress?.totalCalories || 0}
          unit="kcal"
          color="blue"
          icon="🔥"
        />
        <StatCard
          title="Protein"
          value={todayProgress?.totalProtein || 0}
          unit="g"
          color="green"
          icon="💪"
        />
        <StatCard
          title="Carbs"
          value={todayProgress?.totalCarbs || 0}
          unit="g"
          color="yellow"
          icon="🍞"
        />
        <StatCard
          title="Fat"
          value={todayProgress?.totalFat || 0}
          unit="g"
          color="purple"
          icon="🥑"
        />
        <StatCard
          title="Water"
          value={todayProgress?.waterIntake || 0}
          unit="L"
          color="blue"
          icon="💧"
        />
      </div>

      {/* Today's Meals */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Today's Meals
        </h3>
        {todayMeals && todayMeals.length > 0 ? (
          <div className="space-y-3">
            {todayMeals.map((meal) => (
              <div key={meal._id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div>
                  <span className="font-medium text-gray-900 dark:text-white">{meal.name}</span>
                  <span className="ml-2 text-sm text-gray-500 dark:text-gray-400 capitalize">
                    ({meal.type})
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                  {meal.calories} kcal
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">No meals logged today</p>
        )}
      </div>

      {/* Forms */}
      {showMealForm && (
        <QuickMealForm
          recipes={recipes || []}
          onSubmit={handleMealSubmit}
          onCancel={() => setShowMealForm(false)}
        />
      )}

      {showWaterForm && (
        <WaterForm
          currentWater={todayProgress?.waterIntake}
          onSubmit={handleWaterUpdate}
          onCancel={() => setShowWaterForm(false)}
        />
      )}

      {showNotesForm && (
        <NotesForm
          currentNotes={todayProgress?.notes}
          onSubmit={handleNotesUpdate}
          onCancel={() => setShowNotesForm(false)}
        />
      )}
    </div>
  );
}

function QuickActionButton({ icon, title, description, bgColor, onClick }: {
  icon: string;
  title: string;
  description: string;
  bgColor: string;
  onClick: () => void;
}) {
  const colorClasses = {
    green: 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400',
    blue: 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400',
    purple: 'bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400',
    orange: 'bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-400',
    yellow: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-400',
  };

  return (
    <button
      onClick={onClick}
      className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow text-left flex items-center space-x-3"
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl ${colorClasses[bgColor as keyof typeof colorClasses]}`}>
        <span>{icon}</span>
      </div>
      <div>
        <h3 className="font-medium text-gray-900 dark:text-white">{title}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
      </div>
    </button>
  );
}

function StatCard({ title, value, unit, color, icon }: {
  title: string;
  value: number;
  unit: string;
  color: string;
  icon: string;
}) {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600',
    purple: 'from-purple-500 to-purple-600',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center space-x-3 mb-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-${color}-100 dark:bg-${color}-900`}>
          <span className={`text-${color}-600 dark:text-${color}-400 text-xl`}>{icon}</span>
        </div>
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</h3>
      </div>
      <div className="flex items-baseline space-x-2">
        <span className="text-2xl font-bold text-gray-900 dark:text-white">
          {Math.round(value)}
        </span>
        <span className="text-sm text-gray-500 dark:text-gray-400">{unit}</span>
      </div>
    </div>
  );
}

function QuickMealForm({ recipes, onSubmit, onCancel }: {
  recipes: any[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'breakfast' as const,
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    ingredients: '',
    useRecipe: false,
    selectedRecipeId: '',
  });

  const selectedRecipe = recipes.find(r => r._id === formData.selectedRecipeId);

  const handleRecipeSelect = (recipeId: string) => {
    const recipe = recipes.find(r => r._id === recipeId);
    if (recipe) {
      setFormData({
        ...formData,
        selectedRecipeId: recipeId,
        name: recipe.name,
        calories: recipe.calories,
        protein: recipe.protein,
        carbs: recipe.carbs,
        fat: recipe.fat,
        ingredients: recipe.ingredients.join(', '),
        useRecipe: true,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: formData.name,
      type: formData.type,
      calories: formData.calories,
      protein: formData.protein,
      carbs: formData.carbs,
      fat: formData.fat,
      ingredients: formData.ingredients.split(',').map(i => i.trim()).filter(i => i),
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Log Meal
        </h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex rounded-lg bg-gray-100 dark:bg-gray-700 p-1 mb-4">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, useRecipe: false, selectedRecipeId: '', name: '', calories: 0, protein: 0, carbs: 0, fat: 0, ingredients: '' })}
              className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                !formData.useRecipe
                  ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Custom Meal
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, useRecipe: true })}
              className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                formData.useRecipe
                  ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              From Recipe
            </button>
          </div>

          {formData.useRecipe && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Select Recipe
              </label>
              <select
                value={formData.selectedRecipeId}
                onChange={(e) => handleRecipeSelect(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required={formData.useRecipe}
              >
                <option value="">Choose a recipe...</option>
                {recipes.map((recipe) => (
                  <option key={recipe._id} value={recipe._id}>
                    {recipe.name} ({recipe.calories} kcal)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Meal Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
                disabled={formData.useRecipe && !selectedRecipe}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Meal Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Calories
              </label>
              <input
                type="number"
                value={formData.calories}
                onChange={(e) => setFormData({ ...formData, calories: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
                disabled={formData.useRecipe && !selectedRecipe}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Protein (g)
              </label>
              <input
                type="number"
                value={formData.protein}
                onChange={(e) => setFormData({ ...formData, protein: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
                disabled={formData.useRecipe && !selectedRecipe}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Carbs (g)
              </label>
              <input
                type="number"
                value={formData.carbs}
                onChange={(e) => setFormData({ ...formData, carbs: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
                disabled={formData.useRecipe && !selectedRecipe}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Fat (g)
              </label>
              <input
                type="number"
                value={formData.fat}
                onChange={(e) => setFormData({ ...formData, fat: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
                disabled={formData.useRecipe && !selectedRecipe}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Ingredients (comma-separated)
            </label>
            <textarea
              value={formData.ingredients}
              onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              rows={2}
              placeholder="chicken breast, rice, broccoli"
              disabled={formData.useRecipe && !selectedRecipe}
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Log Meal
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function WaterForm({ currentWater, onSubmit, onCancel }: {
  currentWater?: number;
  onSubmit: (water: number) => void;
  onCancel: () => void;
}) {
  const [water, setWater] = useState(currentWater || 0);
  const userSettings = useQuery(api.settings.get);
  const updateSettings = useMutation(api.settings.update);

  const [glassVolume, setGlassVolume] = useState(userSettings?.glassVolumeMl || 250);

  React.useEffect(() => {
    if (userSettings) {
      setGlassVolume(userSettings.glassVolumeMl);
    }
  }, [userSettings]);

  const handleAddGlass = () => {
    setWater(prev => prev + 1);
  };

  const handleRemoveGlass = () => {
    setWater(prev => Math.max(0, prev - 1));
  };

  const handleGlassVolumeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value) || 0;
    setGlassVolume(newVolume > 0 ? newVolume : 1); // Ensure volume is at least 1 to prevent NaN
    await updateSettings({ glassVolumeMl: newVolume > 0 ? newVolume : 1 });
  };

  // Helper function to format volume
  const formatVolume = (ml: number) => {
    if (ml >= 1000) {
      const liters = Math.floor(ml / 1000);
      const remainingMl = ml % 1000;
      return `${liters} L ${remainingMl} ml`;
    }
    return `${ml} ml`;
  };

  // Ensure glassVolume is not 0 to prevent division by zero or NaN
  const safeGlassVolume = glassVolume > 0 ? glassVolume : 1;
  const totalVolumeMl = water * safeGlassVolume;
  const totalVolumeDisplay = formatVolume(totalVolumeMl);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(water);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Update Water Intake
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Glasses of Water
            </label>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handleRemoveGlass}
                className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-bold text-xl"
              >
                -
              </button>
              <input
                type="number"
                value={water}
                onChange={(e) => setWater(parseInt(e.target.value) || 0)}
                className="w-24 text-center px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
              />
              <button
                type="button"
                onClick={handleAddGlass}
                className="p-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold text-xl"
              >
                +
              </button>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Total: {totalVolumeDisplay}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Volume per Glass
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={glassVolume}
                onChange={handleGlassVolumeChange}
                className="w-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
              />
              <span className="text-gray-900 dark:text-white">ml</span>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Update
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NotesForm({ currentNotes, onSubmit, onCancel }: {
  currentNotes?: string;
  onSubmit: (notes: string) => void;
  onCancel: () => void;
}) {
  const [notes, setNotes] = useState(currentNotes || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(notes);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Daily Notes
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              rows={4}
              placeholder="How did you feel today? Any observations about your diet..."
            />
          </div>
          <div className="flex space-x-3">
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Save
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
