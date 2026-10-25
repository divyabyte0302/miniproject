import React from 'react';
import {
  Flame,
  Award,
  CheckCircle2,
  Calendar,
  Pill,
  Droplets,
  Activity,
  Moon,
  Wind,
  Shield,
  Zap,
  Sparkles,
  Trophy,
  ChevronRight,
  TrendingUp,
  RotateCcw,
  Star,
  Check,
  Plus,
} from 'lucide-react';
import { storage } from '../../services/storage';

export interface HabitItem {
  id: string;
  title: string;
  category: string;
  icon: string;
  completed: boolean;
  streakDays: number;
  xpReward: number;
}

export interface DayProgress {
  dayName: string; // 'Mon', 'Tue', etc.
  dateStr: string; // 'Oct 13'
  completionRate: number; // 0 - 100
  isToday: boolean;
  allCompleted: boolean;
}

export interface StreakMilestone {
  id: string;
  days: number;
  title: string;
  description: string;
  unlocked: boolean;
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
  badgeColor: string;
}

const STORAGE_STREAK_KEY = 'lifesphere_habit_streaks_v1';

export const HabitStreakTracker: React.FC<{ className?: string }> = ({ className = '' }) => {
  // Current composite streak
  const [currentStreak, setCurrentStreak] = React.useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_STREAK_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.currentStreak || 14;
      }
    } catch {}
    return 14;
  });

  const [longestStreak, setLongestStreak] = React.useState<number>(19);
  const [freezeShields, setFreezeShields] = React.useState<number>(1);
  const [celebrationMsg, setCelebrationMsg] = React.useState<string | null>(null);
  // Daily Habits
  const [habits, setHabits] = React.useState<HabitItem[]>([
    {
      id: 'h_meds',
      title: 'Daily Prescriptions & Supplements Taken',
      category: 'MEDICATION',
      icon: 'pill',
      completed: true,
      streakDays: 18,
      xpReward: 50,
    },
    {
      id: 'h_water',
      title: 'Daily Hydration Target (2,500+ mL)',
      category: 'HYDRATION',
      icon: 'droplets',
      completed: true,
      streakDays: 12,
      xpReward: 30,
    },
    {
      id: 'h_move',
      title: '30+ Min Aerobic Workout or 8,000 Steps',
      category: 'FITNESS',
      icon: 'activity',
      completed: true,
      streakDays: 15,
      xpReward: 40,
    },
    {
      id: 'h_sleep',
      title: 'Circadian Hygiene & Blue Light Cutoff',
      category: 'MINDFULNESS',
      icon: 'moon',
      completed: false,
      streakDays: 9,
      xpReward: 35,
    },
    {
      id: 'h_env',
      title: 'Local AQI & Allergen Check Before Exercise',
      category: 'ENVIRONMENT',
      icon: 'wind',
      completed: true,
      streakDays: 14,
      xpReward: 25,
    },
  ]);

  const [selectedCategoryFilter, setSelectedCategoryFilter] = React.useState<string>('ALL');
  const availableCategories = ['ALL', 'FITNESS', 'NUTRITION', 'MINDFULNESS', 'MEDICATION', 'HYDRATION', 'ENVIRONMENT'];

  const handleUpdateCategory = (id: string, newCategory: string) => {
    const updated = habits.map((h) => (h.id === id ? { ...h, category: newCategory } : h));
    setHabits(updated);
    saveStreakState(currentStreak, updated);
  };

  const filteredHabits = habits.filter(
    (h) => selectedCategoryFilter === 'ALL' || h.category.toUpperCase() === selectedCategoryFilter.toUpperCase()
  );

  // 7-Day History
  const [weekHistory, setWeekHistory] = React.useState<DayProgress[]>([
    { dayName: 'Mon', dateStr: 'Oct 13', completionRate: 100, isToday: false, allCompleted: true },
    { dayName: 'Tue', dateStr: 'Oct 14', completionRate: 100, isToday: false, allCompleted: true },
    { dayName: 'Wed', dateStr: 'Oct 15', completionRate: 100, isToday: false, allCompleted: true },
    { dayName: 'Thu', dateStr: 'Oct 16', completionRate: 80, isToday: false, allCompleted: false },
    { dayName: 'Fri', dateStr: 'Oct 17', completionRate: 100, isToday: false, allCompleted: true },
    { dayName: 'Sat', dateStr: 'Oct 18', completionRate: 100, isToday: false, allCompleted: true },
    { dayName: 'Sun', dateStr: 'Oct 19', completionRate: 80, isToday: true, allCompleted: false },
  ]);

  // Gamification Milestones
  const milestones: StreakMilestone[] = [
    {
      id: 'm1',
      days: 3,
      title: 'Momentum Spark',
      description: 'Completed 3 consecutive days of wellness routines',
      unlocked: currentStreak >= 3,
      tier: 'BRONZE',
      badgeColor: 'from-amber-600 to-amber-700',
    },
    {
      id: 'm2',
      days: 7,
      title: 'Weekly Synchrony',
      description: 'Sustained full 7-day medication and vital consistency',
      unlocked: currentStreak >= 7,
      tier: 'SILVER',
      badgeColor: 'from-slate-400 to-slate-500',
    },
    {
      id: 'm3',
      days: 14,
      title: 'Clinical Rhythm',
      description: '14 days of unwavering adherence and biometric balance',
      unlocked: currentStreak >= 14,
      tier: 'GOLD',
      badgeColor: 'from-amber-400 to-yellow-500',
    },
    {
      id: 'm4',
      days: 30,
      title: 'Biometric Sovereign',
      description: '30-day continuous health mastery',
      unlocked: currentStreak >= 30,
      tier: 'PLATINUM',
      badgeColor: 'from-cyan-400 to-indigo-500',
    },
  ];

  // Save changes
  const saveStreakState = (streak: number, updatedHabits: HabitItem[]) => {
    try {
      localStorage.setItem(
        STORAGE_STREAK_KEY,
        JSON.stringify({
          currentStreak: streak,
          habits: updatedHabits,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch {}
  };

  // Toggle habit
  const handleToggleHabit = (id: string) => {
    const updated = habits.map((h) => {
      if (h.id === id) {
        const nextCompleted = !h.completed;
        return {
          ...h,
          completed: nextCompleted,
          streakDays: nextCompleted ? h.streakDays + 1 : Math.max(1, h.streakDays - 1),
        };
      }
      return h;
    });

    setHabits(updated);

    const completedCount = updated.filter((h) => h.completed).length;
    const allDone = completedCount === updated.length;

    // Update today's rate in week history
    const newRate = Math.round((completedCount / updated.length) * 100);
    setWeekHistory((prev) =>
      prev.map((d) => (d.isToday ? { ...d, completionRate: newRate, allCompleted: allDone } : d))
    );

    if (allDone) {
      const nextStreak = currentStreak + 1;
      setCurrentStreak(nextStreak);
      setLongestStreak((prev) => Math.max(prev, nextStreak));
      saveStreakState(nextStreak, updated);
      storage.logAction('HABIT_STREAK_DAY_COMPLETE', 'lifestyle', 'all_habits', `Completed all daily wellness activities! Streak: ${nextStreak} days`);
      setCelebrationMsg(`🔥 INCREDIBLE! You completed all wellness activities for today! Streak extended to ${nextStreak} Days!`);
      playChimeSound();
    } else {
      saveStreakState(currentStreak, updated);
    }
  };

  // Play congratulatory chime via Web Audio API
  const playChimeSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const now = ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.12, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.35);
      });
    } catch {}
  };

  const completedTodayCount = habits.filter((h) => h.completed).length;
  const todayPercentage = Math.round((completedTodayCount / habits.length) * 100);

  return (
    <div
      className={`bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden ${className}`}
    >
      {/* 1. Master Flame Gamification Header */}
      <div className="p-6 bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border-b border-slate-800 relative overflow-hidden">
        {/* Subtle orange-amber ambient flame aura */}
        <div className="absolute top-0 left-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            {/* Pulsing Animated Flame Core */}
            <div className="relative shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-500 to-rose-500 flex items-center justify-center shadow-xl shadow-orange-500/30 ring-4 ring-orange-500/20 group">
                <Flame className="w-10 h-10 sm:w-12 sm:h-12 text-slate-950 fill-white animate-pulse" />
              </div>
              <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-slate-900 border border-amber-500/40 text-[10px] font-black font-mono text-amber-300 shadow">
                LVL 4
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Habit Streak & Wellness Gamification</span>
              </div>
              <div className="flex items-baseline gap-2">
                <h2 className="text-2xl sm:text-4xl font-black text-white font-mono tracking-tight">
                  {currentStreak}
                </h2>
                <span className="text-base sm:text-xl font-bold text-amber-300">Days Active Streak!</span>
              </div>
              <p className="text-xs text-slate-400 mt-1 max-w-lg">
                Consistently maintaining your prescribed medication doses, hydration thresholds, and restorative sleep hygiene.
              </p>
            </div>
          </div>

          {/* Quick Streak Stats Cards */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="p-3 bg-slate-950/80 rounded-2xl border border-slate-800 text-center min-w-[105px]">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Best Streak</span>
              <span className="text-lg font-black font-mono text-white mt-0.5 block flex items-center justify-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                {longestStreak} Days
              </span>
              <span className="text-[9px] text-emerald-400 font-medium">Record High</span>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-2xl border border-slate-800 text-center min-w-[105px]">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Travel Shield</span>
              <span className="text-lg font-black font-mono text-cyan-300 mt-0.5 block flex items-center justify-center gap-1">
                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                {freezeShields} Freeze
              </span>
              <span className="text-[9px] text-slate-400">Protects Streak</span>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-2xl border border-slate-800 text-center min-w-[105px]">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Today's Score</span>
              <span className="text-lg font-black font-mono text-emerald-400 mt-0.5 block">
                {todayPercentage}%
              </span>
              <span className="text-[9px] text-slate-400">
                {completedTodayCount} of {habits.length} Done
              </span>
            </div>
          </div>
        </div>

        {/* Celebration Toast Banner */}
        {celebrationMsg && (
          <div className="mt-4 p-3 bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/40 rounded-xl text-xs text-amber-200 flex items-center justify-between gap-2 animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-bold">{celebrationMsg}</span>
            </div>
            <button
              onClick={() => setCelebrationMsg(null)}
              className="px-2 py-0.5 rounded bg-slate-900/60 text-slate-400 hover:text-white text-xs"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* 2. 7-Day Interactive Streak Timeline Heatmap */}
      <div className="p-6 border-b border-slate-800/80 bg-slate-950/40 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Weekly Habit Streak Chronology
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {currentStreak >= 7 ? '🔥 7/7 Days Perfect Consistency' : 'Sustaining Rhythm'}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-3">
          {weekHistory.map((day, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-2xl border flex flex-col items-center justify-between gap-2 transition-all ${
                day.isToday
                  ? 'bg-amber-950/30 border-amber-500/60 shadow-lg shadow-amber-950/20 ring-1 ring-amber-500/40'
                  : day.allCompleted
                  ? 'bg-slate-900/90 border-slate-800/90 hover:border-slate-700'
                  : 'bg-slate-950/70 border-slate-800/60'
              }`}
            >
              <span className="text-[10px] font-bold uppercase text-slate-400">
                {day.dayName}
              </span>

              {/* Flame or Check Icon */}
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform ${
                  day.allCompleted
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 scale-105'
                    : day.isToday
                    ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20 animate-pulse'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                {day.allCompleted ? (
                  <Flame className="w-5 h-5 fill-amber-400 text-amber-400" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-slate-500" />
                )}
              </div>

              <div className="text-center">
                <span
                  className={`text-xs font-mono font-bold block ${
                    day.allCompleted
                      ? 'text-amber-300'
                      : day.isToday
                      ? 'text-orange-300'
                      : 'text-slate-400'
                  }`}
                >
                  {day.completionRate}%
                </span>
                <span className="text-[9px] text-slate-500 block truncate max-w-[48px]">
                  {day.dateStr}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Daily Preventive Habits Interactive Checklist */}
      <div className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>Today's Daily Gamified Habit Check-in</span>
            </h3>
            <p className="text-xs text-slate-400">
              Tap any habit to toggle completion. Every completion directly feeds and reinforces your active day streak.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-xl border border-emerald-500/30">
              +{habits.filter((h) => h.completed).reduce((acc, h) => acc + h.xpReward, 0)} Health XP Earned
            </span>
          </div>
        </div>

        {/* Category Filter Toggle Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {availableCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategoryFilter(cat)}
              className={`px-3 py-1 text-xs font-bold rounded-xl transition-all ${
                selectedCategoryFilter === cat
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat.charAt(0) + cat.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <div className="space-y-2.5">
          {filteredHabits.map((habit) => {
            const isCompleted = habit.completed;

            return (
              <div
                key={habit.id}
                onClick={() => handleToggleHabit(habit.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-4 ${
                  isCompleted
                    ? 'bg-emerald-950/20 border-emerald-500/40 text-white shadow-sm'
                    : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  {/* Custom Checkbox */}
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                      isCompleted
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md shadow-emerald-500/30'
                        : 'border-slate-700 bg-slate-900 hover:border-slate-500'
                    }`}
                  >
                    {isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold leading-snug ${
                          isCompleted ? 'text-white' : 'text-slate-200'
                        }`}
                      >
                        {habit.title}
                      </span>
                      <select
                        value={habit.category}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleUpdateCategory(habit.id, e.target.value);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-slate-900 border border-slate-700 text-slate-300 text-[9px] font-bold uppercase rounded px-1.5 py-0.5 outline-none font-mono cursor-pointer"
                        title="Change category tag"
                      >
                        <option value="FITNESS">Fitness</option>
                        <option value="NUTRITION">Nutrition</option>
                        <option value="MINDFULNESS">Mindfulness</option>
                        <option value="MEDICATION">Medication</option>
                        <option value="HYDRATION">Hydration</option>
                        <option value="ENVIRONMENT">Environment</option>
                        <option value="ACTIVITY">Activity</option>
                        <option value="SLEEP">Sleep</option>
                      </select>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                      <span className="text-amber-400 font-mono flex items-center gap-1 font-semibold">
                        <Flame className="w-3 h-3 fill-amber-400" />
                        {habit.streakDays} Day Sub-Streak
                      </span>
                      <span>•</span>
                      <span className="text-cyan-300 font-mono">+{habit.xpReward} XP</span>
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-xl transition-colors ${
                      isCompleted
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isCompleted ? 'Completed' : 'Tap to Mark Done'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Unlockable Milestone Achievements Tier Badges */}
      <div className="p-6 border-t border-slate-800/80 bg-slate-950/60 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Streak Tiers & Achievement Milestones
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            {milestones.filter((m) => m.unlocked).length} of {milestones.length} Milestones Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {milestones.map((m) => (
            <div
              key={m.id}
              className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                m.unlocked
                  ? 'bg-slate-900/90 border-slate-800 shadow-md ring-1 ring-amber-500/20'
                  : 'bg-slate-950/40 border-slate-800/50 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase text-white bg-gradient-to-r ${m.badgeColor}`}
                  >
                    {m.tier} TIER
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-300 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 fill-amber-400" />
                    {m.days} Days
                  </span>
                </div>

                <h4 className="text-sm font-bold text-white">{m.title}</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  {m.description}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-[10px]">
                {m.unlocked ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked & Active
                  </span>
                ) : (
                  <span className="text-slate-500 font-mono">
                    {Math.max(0, m.days - currentStreak)} Days Remaining
                  </span>
                )}
                <span className="text-amber-400 font-mono font-bold">
                  {m.unlocked ? '✓ 100%' : `${Math.round((currentStreak / m.days) * 100)}%`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
