import React, { useState } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { toast } from 'sonner';

export function Progress() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showWeightForm, setShowWeightForm] = useState(false);
  const [showWaterForm, setShowWaterForm] = useState(false);
  const [showNotesForm, setShowNotesForm] = useState(false);

  const activePlan = useQuery(api.dietPlans.getActive); // Fetch active plan
  const progress = useQuery(api.progress.getByDate, { date: selectedDate });
  const updateWeight = useMutation(api.progress.updateWeight);
  const updateWaterIntake = useMutation(api.progress.updateWaterIntake);
  const addNotes = useMutation(api.progress.addNotes);

  // Get week range for chart
  const getWeekRange = () => {
    const date = new Date(selectedDate);
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    return {
      start: startOfWeek.toISOString().split('T')[0],
      end: endOfWeek.toISOString().split('T')[0]
    };
  };

  const weekRange = getWeekRange();
  const weekProgress = useQuery(api.progress.getByDateRange, {
    startDate: weekRange.start,
    endDate: selectedDate // Changed endDate to selectedDate for "till date" progress
  });

  // Calculate cumulative progress
  const cumulativeProgress = React.useMemo(() => {
    if (!weekProgress) {
      return {
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        waterIntake: 0,
      };
    }
    return weekProgress.reduce((acc, curr) => ({
      totalCalories: acc.totalCalories + (curr.totalCalories || 0),
      totalProtein: acc.totalProtein + (curr.totalProtein || 0),
      totalCarbs: acc.totalCarbs + (curr.totalCarbs || 0),
      totalFat: acc.totalFat + (curr.totalFat || 0),
      waterIntake: acc.waterIntake + (curr.waterIntake || 0),
    }), { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0, waterIntake: 0 });
  }, [weekProgress]);

  // Calculate cumulative targets
  const numberOfDays = weekProgress?.length || 0;
  const cumulativeTargets = React.useMemo(() => {
    if (!activePlan || numberOfDays === 0) {
      return {
        targetCalories: 0,
        targetProtein: 0,
        targetCarbs: 0,
        targetFat: 0,
        waterIntake: 0,
      };
    }
    return {
      targetCalories: activePlan.targetCalories * numberOfDays,
      targetProtein: activePlan.targetProtein * numberOfDays,
      targetCarbs: activePlan.targetCarbs * numberOfDays,
      targetFat: activePlan.targetFat * numberOfDays,
      waterIntake: activePlan.waterIntake * activePlan.duration, // Use activePlan.duration for water intake
    };
  }, [activePlan, numberOfDays]);

  const handleWeightUpdate = async (weight: number) => {
    try {
      await updateWeight({ date: selectedDate, weight });
      toast.success('Weight updated successfully!');
      setShowWeightForm(false);
    } catch (error) {
      toast.error('Failed to update weight');
    }
  };

  const handleWaterUpdate = async (waterIntake: number) => {
    try {
      await updateWaterIntake({ date: selectedDate, waterIntake });
      toast.success('Water intake updated successfully!');
      setShowWaterForm(false);
    } catch (error) {
      toast.error('Failed to update water intake');
    }
  };

  const handleNotesUpdate = async (notes: string) => {
    try {
      await addNotes({ date: selectedDate, notes });
      toast.success('Notes updated successfully!');
      setShowNotesForm(false);
    } catch (error) {
      toast.error('Failed to update notes');
    }
  };

  const handleDayClick = (date: string) => {
    setSelectedDate(date);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Progress Tracker</h2>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        />
      </div>

      {/* Cumulative Progress Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ProgressCard
          title="Cumulative Calories"
          value={cumulativeProgress.totalCalories}
          target={cumulativeTargets.targetCalories}
          unit="kcal"
          color="blue"
          icon="🔥"
        />
        <ProgressCard
          title="Cumulative Protein"
          value={cumulativeProgress.totalProtein}
          target={cumulativeTargets.targetProtein}
          unit="g"
          color="green"
          icon="💪"
        />
        <ProgressCard
          title="Cumulative Carbs"
          value={cumulativeProgress.totalCarbs}
          target={cumulativeTargets.targetCarbs}
          unit="g"
          color="yellow"
          icon="🌾"
        />
        <ProgressCard
          title="Cumulative Fat"
          value={cumulativeProgress.totalFat}
          target={cumulativeTargets.targetFat}
          unit="g"
          color="purple"
          icon="🥑"
        />
        <ProgressCard
          title="Cumulative Water Intake"
          value={cumulativeProgress.waterIntake}
          target={cumulativeTargets.waterIntake}
          unit="L"
          color="blue"
          icon="💧"
        />
      </div>

      {/* Weight and Water Tracking */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Weight</h3>
            <button
              onClick={() => setShowWeightForm(true)}
              className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 text-sm"
            >
              Update
            </button>
          </div>
          {progress?.weight ? (
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {progress.weight} kg
            </div>
          ) : (
            <div className="text-gray-500 dark:text-gray-400">No weight recorded</div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Water Intake</h3>
            <button
              onClick={() => setShowWaterForm(true)}
              className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 text-sm"
            >
              Update
            </button>
          </div>
          {progress?.waterIntake ? (
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {progress.waterIntake} L 💧
            </div>
          ) : (
            <div className="text-gray-500 dark:text-gray-400">No water intake recorded</div>
          )}
        </div>
      </div>

      {/* Weekly Progress Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Weekly Calorie Trend
        </h3>
        <WeeklyChart data={weekProgress || []} onDayClick={handleDayClick} />
      </div>

      {/* Notes Section */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Daily Notes</h3>
          <button
            onClick={() => setShowNotesForm(true)}
            className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 text-sm"
          >
            {progress?.notes ? 'Edit' : 'Add Notes'}
          </button>
        </div>
        {progress?.notes ? (
          <p className="text-gray-700 dark:text-gray-300">{progress.notes}</p>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">No notes for this day</p>
        )}
      </div>

      {/* Forms */}
      {showWeightForm && (
        <WeightForm
          currentWeight={progress?.weight}
          onSubmit={handleWeightUpdate}
          onCancel={() => setShowWeightForm(false)}
        />
      )}

      {showWaterForm && (
        <WaterForm
          currentWater={progress?.waterIntake}
          onSubmit={handleWaterUpdate}
          onCancel={() => setShowWaterForm(false)}
        />
      )}

      {showNotesForm && (
        <NotesForm
          currentNotes={progress?.notes}
          onSubmit={handleNotesUpdate}
          onCancel={() => setShowNotesForm(false)}
        />
      )}
    </div>
  );
}

function ProgressCard({ title, value, target, unit, color, icon }: {
  title: string;
  value: number;
  target?: number; // Added target prop
  unit: string;
  color: string;
  icon: string;
}) {
  const percentage = target ? Math.min((value / target) * 100, 100) : 0; // Calculate percentage
  
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600',
    purple: 'from-purple-500 to-purple-600',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</h3>
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="flex items-baseline space-x-2">
        <span className="text-2xl font-bold text-gray-900 dark:text-white">
          {Math.round(value)}
        </span>
        <span className="text-sm text-gray-500 dark:text-gray-400">{unit}</span>
      </div>
      {target && ( // Conditionally render progress bar if target is provided
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
            <span>Progress</span>
            <span>{Math.round(percentage)}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full bg-gradient-to-r ${colorClasses[color as keyof typeof colorClasses]}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function WeeklyChart({ data, onDayClick }: { data: any[]; onDayClick: (date: string) => void }) {
  const maxCalories = Math.max(...data.map(d => d.totalCalories), 1);
  
  return (
    <div className="space-y-4">
      {data.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-center py-8">
          No data available for this week
        </p>
      ) : (
        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => {
            const dayData = data.find(d => new Date(d.date).getDay() === index);
            const height = dayData ? (dayData.totalCalories / maxCalories) * 100 : 0;
            
            return (
              <div key={day} className="text-center">
                <div className="text-xs text-gray-600 dark:text-gray-400 mb-2">{day}</div>
                <button
                  onClick={() => dayData && onDayClick(dayData.date)}
                  className="w-full h-24 bg-gray-200 dark:bg-gray-700 rounded relative hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                  disabled={!dayData}
                >
                  <div
                    className="absolute bottom-0 w-full bg-gradient-to-t from-green-500 to-green-400 rounded"
                    style={{ height: `${height}%` }}
                  />
                </button>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  {dayData ? dayData.totalCalories : 0}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function WeightForm({ currentWeight, onSubmit, onCancel }: {
  currentWeight?: number;
  onSubmit: (weight: number) => void;
  onCancel: () => void;
}) {
  const [weight, setWeight] = useState(currentWeight || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(weight);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Update Weight
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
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

function WaterForm({ currentWater, onSubmit, onCancel }: {
  currentWater?: number;
  onSubmit: (water: number) => void;
  onCancel: () => void;
}) {
  const [water, setWater] = useState(currentWater || 0);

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
              Water Intake (liters)
            </label>
            <input
              type="number"
              step="0.1"
              value={water}
              onChange={(e) => setWater(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
            />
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
