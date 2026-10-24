import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot,
  Legend,
} from 'recharts';
import {
  Flame,
  TrendingUp,
  Calendar,
  CheckCircle2,
  Award,
  Shield,
  Layers,
  Sparkles,
  BarChart2,
  Activity,
  Filter,
  Info,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import { storage } from '../../services/storage';

export interface DayHabitRecord {
  date: string; // 'Oct 22'
  fullDate: string; // '2026-10-22'
  dayOfWeek: string; // 'Thu'
  streakDays: number;
  completionRate: number; // 0 - 100
  habitsCompleted: number;
  totalHabits: number;
  medicationDone: boolean;
  hydrationDone: boolean;
  activityDone: boolean;
  sleepDone: boolean;
  environmentDone: boolean;
  shieldUsed?: boolean;
  milestoneReached?: string | null;
}

const STORAGE_30D_HISTORY_KEY = 'lifesphere_habit_history_30d_v2';

/**
 * Generate 30 days of realistic habit tracking and streak progression data
 * culminating in the current active streak.
 */
function generateDefault30DayHistory(): DayHabitRecord[] {
  const records: DayHabitRecord[] = [];
  const today = new Date(); // 2026-10-22

  // A realistic 30-day streak trajectory:
  // Starts early in the month building a streak, had a brief reset on day 8,
  // then sustained unbroken momentum through day 22 (current 14-day streak).
  let runningStreak = 0;

  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);

    const monthStr = d.toLocaleString('en-US', { month: 'short' });
    const dayNum = d.getDate();
    const dateStr = `${monthStr} ${dayNum}`;
    const fullDate = d.toISOString().split('T')[0];
    const dayOfWeek = d.toLocaleString('en-US', { weekday: 'short' });

    // Days 29 to 23 ago: initial momentum (streak 1 to 7)
    // Day 22 ago: lapse day (streak reset to 0)
    // Days 21 to 15 ago: second cycle (streak 1 to 7)
    // Day 14 ago: freeze shield protected day
    // Days 13 to 0 ago: current active run reaching 14 days
    let completionRate = 100;
    let habitsCompleted = 5;
    let shieldUsed = false;
    let milestone: string | null = null;
    let medDone = true;
    let hydDone = true;
    let actDone = true;
    let slpDone = true;
    let envDone = true;

    if (i === 22) {
      // Day with lapsed routines 22 days ago
      completionRate = 40;
      habitsCompleted = 2;
      medDone = true;
      hydDone = true;
      actDone = false;
      slpDone = false;
      envDone = false;
      runningStreak = 0;
    } else if (i === 14) {
      // Protected by freeze shield
      completionRate = 60;
      habitsCompleted = 3;
      medDone = true;
      hydDone = true;
      actDone = false;
      slpDone = false;
      envDone = true;
      shieldUsed = true;
      // Streak preserved thanks to shield
      runningStreak = Math.max(1, runningStreak);
    } else if (i === 7 || i === 2) {
      // 80% completion day (4/5 done) - still counts towards streak consistency
      completionRate = 80;
      habitsCompleted = 4;
      medDone = true;
      hydDone = true;
      actDone = true;
      slpDone = i === 2 ? false : true;
      envDone = i === 2 ? true : false;
      runningStreak += 1;
    } else {
      // 100% complete day
      completionRate = 100;
      habitsCompleted = 5;
      runningStreak += 1;
    }

    if (runningStreak === 3) {
      milestone = 'Momentum Spark';
    } else if (runningStreak === 7) {
      milestone = 'Weekly Synchrony';
    } else if (runningStreak === 14) {
      milestone = 'Clinical Rhythm';
    }

    records.push({
      date: dateStr,
      fullDate,
      dayOfWeek,
      streakDays: runningStreak,
      completionRate,
      habitsCompleted,
      totalHabits: 5,
      medicationDone: medDone,
      hydrationDone: hydDone,
      activityDone: actDone,
      sleepDone: slpDone,
      environmentDone: envDone,
      shieldUsed,
      milestoneReached: milestone,
    });
  }

  return records;
}

export const HabitStreakHistoryChart: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [history, setHistory] = React.useState<DayHabitRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_30D_HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 14) {
          return parsed;
        }
      }
    } catch {}
    return generateDefault30DayHistory();
  });

  const [viewMode, setViewMode] = React.useState<'STREAK' | 'ADHERENCE' | 'CATEGORIES'>('STREAK');
  const [timeFilter, setTimeFilter] = React.useState<'30D' | '14D' | '7D'>('30D');

  // Filtered dataset according to timeframe
  const displayedData = React.useMemo(() => {
    const count = timeFilter === '7D' ? 7 : timeFilter === '14D' ? 14 : 30;
    return history.slice(-count);
  }, [history, timeFilter]);

  // Aggregate metrics
  const stats = React.useMemo(() => {
    const totalDays = displayedData.length;
    const avgAdherence = Math.round(
      displayedData.reduce((acc, curr) => acc + curr.completionRate, 0) / (totalDays || 1)
    );
    const maxStreak = Math.max(...displayedData.map((d) => d.streakDays));
    const currentStreak = displayedData[displayedData.length - 1]?.streakDays || 0;
    const perfectDays = displayedData.filter((d) => d.completionRate === 100).length;
    const shieldsUsed = displayedData.filter((d) => d.shieldUsed).length;
    const totalCompletedHabits = displayedData.reduce((acc, curr) => acc + curr.habitsCompleted, 0);
    const totalPossibleHabits = totalDays * 5;

    return {
      totalDays,
      avgAdherence,
      maxStreak,
      currentStreak,
      perfectDays,
      shieldsUsed,
      totalCompletedHabits,
      totalPossibleHabits,
    };
  }, [displayedData]);

  // Custom sleek tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;
    const item: DayHabitRecord = payload[0].payload;

    return (
      <div className="bg-slate-950/95 backdrop-blur-md border border-slate-700/80 p-3.5 rounded-xl shadow-2xl text-xs space-y-2 min-w-[200px] z-50">
        <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
          <span className="font-bold text-white flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            {item.date} ({item.dayOfWeek})
          </span>
          <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">
            {item.completionRate}% Adherence
          </span>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              Active Streak:
            </span>
            <span className="font-bold font-mono text-amber-300">
              {item.streakDays} {item.streakDays === 1 ? 'Day' : 'Days'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">Habits Done:</span>
            <span className="font-mono text-white font-semibold">
              {item.habitsCompleted} / {item.totalHabits}
            </span>
          </div>
        </div>

        {/* Individual habits breakdown */}
        <div className="pt-1.5 border-t border-slate-800/80 grid grid-cols-2 gap-1 text-[10px]">
          <span className={item.medicationDone ? 'text-emerald-400' : 'text-slate-500'}>
            {item.medicationDone ? '✓' : '✗'} Prescriptions
          </span>
          <span className={item.hydrationDone ? 'text-cyan-400' : 'text-slate-500'}>
            {item.hydrationDone ? '✓' : '✗'} Hydration
          </span>
          <span className={item.activityDone ? 'text-amber-400' : 'text-slate-500'}>
            {item.activityDone ? '✓' : '✗'} Workout
          </span>
          <span className={item.sleepDone ? 'text-indigo-400' : 'text-slate-500'}>
            {item.sleepDone ? '✓' : '✗'} Circadian
          </span>
          <span className={item.environmentDone ? 'text-teal-400 col-span-2' : 'text-slate-500 col-span-2'}>
            {item.environmentDone ? '✓' : '✗'} AQI / Allergy Check
          </span>
        </div>

        {item.shieldUsed && (
          <div className="mt-1 flex items-center gap-1 text-[10px] text-cyan-300 bg-cyan-950/60 p-1 rounded border border-cyan-800/60">
            <Shield className="w-3 h-3 text-cyan-400" />
            <span>Freeze Shield preserved streak</span>
          </div>
        )}

        {item.milestoneReached && (
          <div className="mt-1 flex items-center gap-1 text-[10px] text-amber-300 bg-amber-950/60 p-1 rounded border border-amber-800/60 font-semibold">
            <Award className="w-3 h-3 text-amber-400" />
            <span>Milestone: {item.milestoneReached}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-5 sm:p-6 space-y-5 ${className}`}>
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1">
            <Flame className="w-4 h-4 fill-amber-400 text-amber-500 animate-pulse" />
            Historical Gamification Telemetry
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            30-Day Habit Streak & Consistency Trajectory
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Visualizing uninterrupted medication adherence, circadian routines, and wellness streaks mapped over the last 30 days.
          </p>
        </div>

        {/* View Mode & Range Selectors */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Time Filter */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            {(['7D', '14D', '30D'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeFilter(range)}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                  timeFilter === range
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          {/* Visualization Mode */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewMode('STREAK')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
                viewMode === 'STREAK'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Streak Growth</span>
            </button>
            <button
              onClick={() => setViewMode('ADHERENCE')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
                viewMode === 'ADHERENCE'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Daily %</span>
            </button>
            <button
              onClick={() => setViewMode('CATEGORIES')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
                viewMode === 'CATEGORIES'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Domain Sync</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Summary Stat Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/90 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-medium">Current Streak</span>
            <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black font-mono text-amber-400">
              {stats.currentStreak}
            </span>
            <span className="text-xs text-slate-400">Days</span>
          </div>
          <span className="text-[10px] text-emerald-400 flex items-center gap-0.5 mt-0.5">
            <ArrowUpRight className="w-3 h-3" /> Unbroken pace
          </span>
        </div>

        <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/90 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-medium">Period Adherence</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black font-mono text-emerald-400">
              {stats.avgAdherence}%
            </span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            {stats.totalCompletedHabits} / {stats.totalPossibleHabits} habits completed
          </span>
        </div>

        <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/90 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-medium">Perfect 100% Days</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black font-mono text-cyan-400">
              {stats.perfectDays}
            </span>
            <span className="text-xs text-slate-400">/ {stats.totalDays}</span>
          </div>
          <span className="text-[10px] text-cyan-400/80 mt-0.5 block">
            {Math.round((stats.perfectDays / stats.totalDays) * 100)}% flawless consistency
          </span>
        </div>

        <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/90 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-medium">Longest Recorded</span>
            <Award className="w-3.5 h-3.5 text-yellow-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black font-mono text-yellow-400">
              {stats.maxStreak}
            </span>
            <span className="text-xs text-slate-400">Days</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            Personal all-time benchmark
          </span>
        </div>
      </div>

      {/* Main Recharts Container */}
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {viewMode === 'STREAK' ? (
            <AreaChart data={displayedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="streakGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="rateGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
                domain={[0, 'dataMax + 2']}
              />
              <Tooltip content={<CustomTooltip />} />

              {/* Milestone references */}
              <ReferenceLine y={7} stroke="#475569" strokeDasharray="3 3" label={{ value: '7D Milestone', fill: '#94a3b8', fontSize: 10, position: 'insideTopLeft' }} />
              <ReferenceLine y={14} stroke="#f59e0b" strokeDasharray="3 3" strokeOpacity={0.5} label={{ value: '14D Milestone', fill: '#f59e0b', fontSize: 10, position: 'insideTopLeft' }} />

              <Area
                type="monotone"
                dataKey="streakDays"
                name="Streak Days"
                stroke="#f59e0b"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#streakGradient)"
                activeDot={{ r: 6, fill: '#f59e0b', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          ) : viewMode === 'ADHERENCE' ? (
            <BarChart data={displayedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
                domain={[0, 100]}
                unit="%"
              />
              <Tooltip content={<CustomTooltip />} />

              <ReferenceLine
                y={80}
                stroke="#10b981"
                strokeDasharray="3 3"
                label={{ value: '80% Target', fill: '#10b981', fontSize: 10, position: 'insideTopLeft' }}
              />

              <Bar
                dataKey="completionRate"
                name="Daily Adherence %"
                radius={[4, 4, 0, 0]}
                fill="#10b981"
              />
            </BarChart>
          ) : (
            <LineChart data={displayedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
                domain={[0, 5]}
                tickCount={6}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                iconType="circle"
              />

              <Line
                type="monotone"
                dataKey="habitsCompleted"
                name="Habits Completed (/5)"
                stroke="#06b6d4"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#06b6d4' }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="stepAfter"
                dataKey="streakDays"
                name="Continuous Streak Length"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Legend & Explanatory Footer */}
      <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Streak Velocity (Continuous Days)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Target Threshold (≥80%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span>Streak Freeze Active Safeguard</span>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[11px] text-slate-500">
          <Clock className="w-3.5 h-3.5" />
          <span>Real-time sync with Wearables & Prescriptions</span>
        </div>
      </div>
    </div>
  );
};
