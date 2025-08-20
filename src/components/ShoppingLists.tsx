import React, { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { toast } from 'sonner';

export function ShoppingLists() {
  const [showForm, setShowForm] = useState(false);
  const [editingList, setEditingList] = useState<any>(null);

  const shoppingLists = useQuery(api.shoppingLists.list);
  const dietPlans = useQuery(api.dietPlans.list);
  const createList = useMutation(api.shoppingLists.create);
  const updateList = useMutation(api.shoppingLists.update);
  const deleteList = useMutation(api.shoppingLists.remove);
  const generateFromDietPlan = useMutation(api.shoppingLists.generateFromDietPlan);

  const handleSubmit = async (formData: any) => {
    try {
      if (editingList) {
        await updateList({ id: editingList._id, ...formData });
        toast.success('Shopping list updated successfully!');
      } else {
        await createList(formData);
        toast.success('Shopping list created successfully!');
      }
      setShowForm(false);
      setEditingList(null);
    } catch (error) {
      toast.error('Failed to save shopping list');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this shopping list?')) {
      try {
        await deleteList({ id: id as any });
        toast.success('Shopping list deleted successfully!');
      } catch (error) {
        toast.error('Failed to delete shopping list');
      }
    }
  };

  const handleGenerateFromPlan = async (dietPlanId: string) => {
    try {
      const today = new Date();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      
      await generateFromDietPlan({
        dietPlanId: dietPlanId as any,
        weekStartDate: startOfWeek.toISOString().split('T')[0]
      });
      toast.success('Shopping list generated from diet plan!');
    } catch (error) {
      toast.error('Failed to generate shopping list');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Shopping Lists</h2>
        <div className="flex space-x-3">
          {dietPlans && dietPlans.length > 0 && (
            <div className="relative">
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    handleGenerateFromPlan(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">Generate from Diet Plan</option>
                {dietPlans.map((plan) => (
                  <option key={plan._id} value={plan._id}>
                    {plan.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Create New List
          </button>
        </div>
      </div>

      {showForm && (
        <ShoppingListForm
          list={editingList}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingList(null);
          }}
        />
      )}

      <div className="grid gap-6">
        {shoppingLists?.map((list) => (
          <ShoppingListCard
            key={list._id}
            list={list}
            onEdit={() => {
              setEditingList(list);
              setShowForm(true);
            }}
            onDelete={() => handleDelete(list._id)}
            onUpdate={(updatedList) => updateList({ id: list._id, ...updatedList })}
          />
        ))}
      </div>

      {shoppingLists?.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🛒</div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No shopping lists yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Create a shopping list or generate one from your diet plan.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Create Your First List
          </button>
        </div>
      )}
    </div>
  );
}

function ShoppingListCard({ list, onEdit, onDelete, onUpdate }: {
  list: any;
  onEdit: () => void;
  onDelete: () => void;
  onUpdate: (list: any) => void;
}) {
  const toggleItem = (index: number) => {
    const updatedItems = [...list.items];
    updatedItems[index].purchased = !updatedItems[index].purchased;
    onUpdate({ name: list.name, items: updatedItems });
  };

  const completedItems = list.items.filter((item: any) => item.purchased).length;
  const totalItems = list.items.length;
  const completionPercentage = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  const itemsByCategory = list.items.reduce((acc: any, item: any) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            {list.name}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {completedItems} of {totalItems} items completed
          </p>
          {list.weekStartDate && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Week of {new Date(list.weekStartDate).toLocaleDateString()}
            </p>
          )}
        </div>
        <div className="flex space-x-2">
          <button
            onClick={onEdit}
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm"
          >
            Edit
          </button>
          <button
            onClick={onDelete}
            className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-sm"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-green-500 to-green-600"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>

      {/* Items by Category */}
      <div className="space-y-4">
        {Object.entries(itemsByCategory).map(([category, items]: [string, any]) => (
          <div key={category}>
            <h4 className="font-medium text-gray-900 dark:text-white mb-2 text-sm uppercase tracking-wide">
              {category}
            </h4>
            <div className="space-y-2">
              {items.map((item: any, index: number) => {
                const globalIndex = list.items.findIndex((i: any) => i === item);
                return (
                  <div
                    key={globalIndex}
                    className={`flex items-center space-x-3 p-2 rounded-lg transition-colors ${
                      item.purchased
                        ? 'bg-green-50 dark:bg-green-900/20'
                        : 'bg-gray-50 dark:bg-gray-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={item.purchased}
                      onChange={() => toggleItem(globalIndex)}
                      className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                    />
                    <div className="flex-1">
                      <span
                        className={`${
                          item.purchased
                            ? 'line-through text-gray-500 dark:text-gray-400'
                            : 'text-gray-900 dark:text-white'
                        }`}
                      >
                        {item.ingredient}
                      </span>
                      <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
                        ({item.quantity})
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ShoppingListForm({ list, onSubmit, onCancel }: {
  list?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    name: list?.name || '',
    items: list?.items || [{ ingredient: '', quantity: '', category: 'Other', purchased: false }],
  });

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { ingredient: '', quantity: '', category: 'Other', purchased: false }],
    });
  };

  const removeItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_: any, i: number) => i !== index),
    });
  };

  const updateItem = (index: number, field: string, value: string) => {
    const updatedItems = [...formData.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setFormData({ ...formData, items: updatedItems });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = formData.items.filter((item: any) => item.ingredient.trim());
    onSubmit({ ...formData, items: validItems });
  };

  const categories = ['Fruits', 'Vegetables', 'Meat & Seafood', 'Dairy', 'Grains', 'Other'];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        {list ? 'Edit Shopping List' : 'Create New Shopping List'}
      </h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            List Name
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
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Items
            </label>
            <button
              type="button"
              onClick={addItem}
              className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 text-sm"
            >
              + Add Item
            </button>
          </div>
          
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {formData.items.map((item: any, index: number) => (
              <div key={index} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Ingredient"
                  value={item.ingredient}
                  onChange={(e) => updateItem(index, 'ingredient', e.target.value)}
                  className="col-span-5 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                />
                <input
                  type="text"
                  placeholder="Quantity"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                  className="col-span-3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                />
                <select
                  value={item.category}
                  onChange={(e) => updateItem(index, 'category', e.target.value)}
                  className="col-span-3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="col-span-1 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-sm"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            {list ? 'Update List' : 'Create List'}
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
