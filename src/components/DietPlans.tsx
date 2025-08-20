import React, { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { toast } from 'sonner';

export function DietPlans() {
  const [showForm, setShowForm] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any>(null);
  
  const dietPlans = useQuery(api.dietPlans.list);
  const createPlan = useMutation(api.dietPlans.create);
  const updatePlan = useMutation(api.dietPlans.update);
  const deletePlan = useMutation(api.dietPlans.remove);
  const activatePlan = useMutation(api.dietPlans.activate);

  const handleSubmit = async (formData: any) => {
    try {
      if (editingPlan) {
        await updatePlan({ id: editingPlan._id, ...formData });
        toast.success('Diet plan updated successfully!');
      } else {
        await createPlan(formData);
        toast.success('Diet plan created successfully!');
      }
      setShowForm(false);
      setEditingPlan(null);
    } catch (error) {
      toast.error('Failed to save diet plan');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this diet plan?')) {
      try {
        await deletePlan({ id: id as any });
        toast.success('Diet plan deleted successfully!');
      } catch (error) {
        toast.error('Failed to delete diet plan');
      }
    }
  };

  const handleActivate = async (id: string) => {
    try {
      await activatePlan({ id: id as any });
      toast.success('Diet plan activated!');
    } catch (error) {
      toast.error('Failed to activate diet plan');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Diet Plans</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Create New Plan
        </button>
      </div>

      {showForm && (
        <DietPlanForm
          plan={editingPlan}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingPlan(null);
          }}
        />
      )}

      <div className="grid gap-6">
        {dietPlans?.map((plan) => (
          <div
            key={plan._id}
            className={`bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border-2 transition-colors ${
              plan.isActive
                ? 'border-green-500 dark:border-green-400'
                : 'border-gray-200 dark:border-gray-700'
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                  {plan.name}
                  {plan.isActive && (
                    <span className="ml-2 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs px-2 py-1 rounded-full">
                      Active
                    </span>
                  )}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mt-1">{plan.description}</p>
              </div>
              <div className="flex space-x-2">
                {!plan.isActive && (
                  <button
                    onClick={() => handleActivate(plan._id)}
                    className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                  >
                    Activate
                  </button>
                )}
                <button
                  onClick={() => {
                    setEditingPlan(plan);
                    setShowForm(true);
                  }}
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(plan._id)}
                  className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {plan.targetCalories}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Calories</div>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {plan.targetProtein}g
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Protein</div>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {plan.targetCarbs}g
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Carbs</div>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {plan.targetFat}g
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Fat</div>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="text-lg font-semibold text-gray-900 dark:text-white">
                  {plan.waterIntake}L
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Water Intake</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {dietPlans?.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No diet plans yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Create your first diet plan to get started on your health journey.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Create Your First Plan
          </button>
        </div>
      )}
    </div>
  );
}

function DietPlanForm({ plan, onSubmit, onCancel }: {
  plan?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    name: plan?.name || '',
    description: plan?.description || '',
    targetCalories: plan?.targetCalories || 2000,
    targetProtein: plan?.targetProtein || 150,
    targetCarbs: plan?.targetCarbs || 200,
    targetFat: plan?.targetFat || 65,
    duration: plan?.duration || 30,
    waterIntake: plan?.waterIntake || 2, // Default to 2 liters
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        {plan ? 'Edit Diet Plan' : 'Create New Diet Plan'}
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Plan Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            rows={3}
            required
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Calories
            </label>
            <input
              type="number"
              value={formData.targetCalories}
              onChange={(e) => setFormData({ ...formData, targetCalories: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Protein (g)
            </label>
            <input
              type="number"
              value={formData.targetProtein}
              onChange={(e) => setFormData({ ...formData, targetProtein: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Carbs (g)
            </label>
            <input
              type="number"
              value={formData.targetCarbs}
              onChange={(e) => setFormData({ ...formData, targetCarbs: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Fat (g)
            </label>
            <input
              type="number"
              value={formData.targetFat}
              onChange={(e) => setFormData({ ...formData, targetFat: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Duration (days)
          </label>
          <input
            type="number"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Water Intake (liters)
          </label>
          <input
            type="number"
            step="0.1"
            value={formData.waterIntake}
            onChange={(e) => setFormData({ ...formData, waterIntake: parseFloat(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            required
          />
        </div>

        <div className="flex space-x-3">
          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            {plan ? 'Update Plan' : 'Create Plan'}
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
  );
}
