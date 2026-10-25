import React from 'react';
import {
  Target,
  Plus,
  CheckCircle2,
  TrendingUp,
  Sliders,
  X,
  Check,
  Award,
  Sparkles,
} from 'lucide-react';
import { storage } from '../../services/storage';

export interface NumericalGoal {
  id: string;
  title: string;
  currentValue: number;
  targetValue: number;
  unit: string; // 'glasses', 'steps', 'minutes', etc.
  category: string;
  color: string; // tailwind color class
}

const STORAGE_NUMERICAL_GOALS_KEY = 'lifesphere_numerical_habit_goals_v1';

const DEFAULT_NUMERICAL_GOALS: NumericalGoal[] = [
  {
    id: 'ng_1',
    title: 'Water Intake',
    currentValue: 6,
    targetValue: 8,
    unit: 'glasses',
    category: 'Hydration',
    color: 'bg-cyan-400',
  },
  {
    id: 'ng_2',
    title: 'Daily Steps',
    currentValue: 7400,
    targetValue: 10000,
    unit: 'steps',
    category: 'Activity',
    color: 'bg-amber-400',
  },
  {
    id: 'ng_3',
    title: 'Cardio Aerobic Exercise',
    currentValue: 35,
    targetValue: 45,
    unit: 'mins',
    category: 'Fitness',
    color: 'bg-emerald-400',
  },
  {
    id: 'ng_4',
    title: 'Meditation & Breathwork',
    currentValue: 10,
    targetValue: 15,
    unit: 'mins',
    category: 'Mindfulness',
    color: 'bg-indigo-400',
  },
];

export const NumericalHabitGoals: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [goals, setGoals] = React.useState<NumericalGoal[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_NUMERICAL_GOALS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_NUMERICAL_GOALS;
  });

  const [showAddModal, setShowAddModal] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newTarget, setNewTarget] = React.useState('8');
  const [newUnit, setNewUnit] = React.useState('glasses');
  const [newCategory, setNewCategory] = React.useState('Hydration');
  const [toast, setToast] = React.useState<string | null>(null);

  const saveGoals = (updated: NumericalGoal[]) => {
    setGoals(updated);
    try {
      localStorage.setItem(STORAGE_NUMERICAL_GOALS_KEY, JSON.stringify(updated));
    } catch {}
  };

  const handleIncrement = (id: string, delta: number) => {
    const updated = goals.map((g) => {
      if (g.id === id) {
        const nextVal = Math.max(0, g.currentValue + delta);
        return { ...g, currentValue: nextVal };
      }
      return g;
    });
    saveGoals(updated);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const goal: NumericalGoal = {
      id: `ng_${Date.now()}`,
      title: newTitle.trim(),
      currentValue: 0,
      targetValue: Number(newTarget) || 10,
      unit: newUnit.trim() || 'units',
      category: newCategory.trim() || 'General',
      color: 'bg-emerald-400',
    };

    saveGoals([...goals, goal]);
    setNewTitle('');
    setShowAddModal(false);
    setToast(`Added numerical goal "${goal.title}"`);
    setTimeout(() => setToast(null), 2500);
  };

  const completedCount = goals.filter((g) => g.currentValue >= g.targetValue).length;

  return (
    <div className={`bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-5 sm:p-6 space-y-5 ${className}`}>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded-xl shadow-xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
            <Target className="w-4 h-4 text-emerald-400 animate-pulse" />
            Quantifiable Habit Metrics
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Numerical Daily Goals & Progress Targets
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Define specific numerical thresholds for your daily habits (e.g. glasses of water, step counts, exercise minutes) with real-time progress bars.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-3 py-2 bg-slate-950 rounded-xl border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Goals Achieved</span>
            <span className="text-lg font-black font-mono text-emerald-400">
              {completedCount} / {goals.length}
            </span>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Custom Goal</span>
          </button>
        </div>
      </div>

      {/* Goals Progress Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
          const isComplete = goal.currentValue >= goal.targetValue;

          return (
            <div
              key={goal.id}
              className={`p-4 rounded-2xl border transition-all space-y-3 flex flex-col justify-between ${
                isComplete
                  ? 'bg-emerald-500/10 border-emerald-500/40'
                  : 'bg-slate-950/70 border-slate-800/90'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded font-bold bg-slate-800 text-slate-300">
                      {goal.category}
                    </span>
                    <h3 className="text-sm font-bold text-white">{goal.title}</h3>
                  </div>
                  <span className={`text-xs font-mono font-bold ${isComplete ? 'text-emerald-400' : 'text-slate-300'}`}>
                    {goal.currentValue.toLocaleString()} / {goal.targetValue.toLocaleString()} {goal.unit}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isComplete ? 'bg-emerald-400' : 'bg-cyan-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Increment / Decrement Controls */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                <span className="text-[10px] text-slate-400">{pct}% completed</span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleIncrement(goal.id, goal.unit === 'steps' ? -500 : -1)}
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold flex items-center justify-center transition-colors"
                    title="Decrease"
                  >
                    -
                  </button>
                  <button
                    onClick={() => handleIncrement(goal.id, goal.unit === 'steps' ? 500 : 1)}
                    className="px-2.5 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                    title="Increase progress"
                  >
                    <Plus className="w-3 h-3" /> {goal.unit === 'steps' ? '500' : '1'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Goal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-400" />
                Add Numerical Daily Habit Goal
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddGoal} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Goal Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Read Pages, Push-ups, Water"
                  className="w-full bg-slate-950 border border-slate-700 text-white text-xs rounded-xl px-3 py-2.5 outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Daily Target Value</label>
                  <input
                    type="number"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 text-white text-xs rounded-xl px-3 py-2.5 outline-none focus:border-emerald-500 font-mono"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Unit Label</label>
                  <input
                    type="text"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    placeholder="e.g. pages, reps, ml"
                    className="w-full bg-slate-950 border border-slate-700 text-white text-xs rounded-xl px-3 py-2.5 outline-none focus:border-emerald-500"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-white text-xs rounded-xl px-3 py-2.5 outline-none focus:border-emerald-500"
                >
                  <option value="Hydration">Hydration</option>
                  <option value="Activity">Activity</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Mindfulness">Mindfulness</option>
                  <option value="Nutrition">Nutrition</option>
                  <option value="Productivity">Productivity</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold shadow"
                >
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
