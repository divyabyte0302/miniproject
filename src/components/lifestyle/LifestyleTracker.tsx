import React from 'react';
import {
  Activity,
  Droplets,
  Moon,
  Coffee,
  Heart,
  Flame,
  CheckCircle2,
  Plus,
  TrendingUp,
  Sparkles,
  Smile,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { HabitStreakTracker } from './HabitStreakTracker';
import { HabitStreakHistoryChart } from './HabitStreakHistoryChart';

export const LifestyleTracker: React.FC = () => {
  const [waterMl, setWaterMl] = React.useState(2250);
  const targetWaterMl = 3000;
  const [caffeineMg, setCaffeineMg] = React.useState(160);
  const [activeMinutes, setActiveMinutes] = React.useState(45);
  const [stressLevel, setStressLevel] = React.useState<'Low' | 'Moderate' | 'Elevated'>('Low');
  const [sleepScore] = React.useState(88);
  const [toast, setToast] = React.useState<string | null>(null);

  const [habits, setHabits] = React.useState([
    { id: 'h1', title: 'Morning Hydration (500ml water before coffee)', done: true },
    { id: 'h2', title: '15-min Outdoor Sunlight Exposure for Circadian Rhythm', done: true },
    { id: 'h3', title: 'Low-Particulate Air Quality Check Before Outdoor Run', done: true },
    { id: 'h4', title: 'Blue Light Filter & Screen Cutoff 60 min before sleep', done: false },
    { id: 'h5', title: 'Anti-Inflammatory Mediterranean Lunch Balance', done: true },
  ]);

  const toggleHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h))
    );
  };

  const handleAddWater = (ml: number) => {
    setWaterMl((prev) => {
      const updated = Math.min(4500, prev + ml);
      storage.logAction('LIFESTYLE_LOG', 'hydration', `${ml}ml`, `Logged ${ml}ml water intake`);
      return updated;
    });
    setToast(`Added +${ml} mL hydration`);
    setTimeout(() => setToast(null), 2500);
  };

  const handleLogCaffeine = (mg: number) => {
    setCaffeineMg((prev) => prev + mg);
    setToast(`Logged ${mg} mg caffeine`);
    setTimeout(() => setToast(null), 2500);
  };

  const waterPct = Math.min(100, Math.round((waterMl / targetWaterMl) * 100));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded-xl shadow-xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
              <Activity className="w-4 h-4" />
              Module 14 — Continuous Lifestyle Intelligence
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              Lifestyle Habits & Biometric Balance
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Track daily hydration, circadian hygiene, physical activity, and stress resilience. These lifestyle records continuously feed the AI Health Snapshot to assess recovery against environmental stressors.
            </p>
          </div>

          <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-center shrink-0 min-w-[160px]">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Habits Adherence</span>
            <span className="text-2xl font-black font-mono text-emerald-400">
              {Math.round((habits.filter((h) => h.done).length / habits.length) * 100)}%
            </span>
            <span className="text-[10px] text-slate-400 block">4 of 5 Complete Today</span>
          </div>
        </div>
      </div>

      {/* Habit Streak Gamification (Flame Icons, Day Counts, Medication & Wellness Streaks) */}
      <HabitStreakTracker />

      {/* 30-Day Historical Habit Streak Progress Chart via Recharts */}
      <HabitStreakHistoryChart />

      {/* Micro-Dashboard 4 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Hydration Tracker */}
        <div className="p-5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                <Droplets className="w-4 h-4" />
                Hydration Intake
              </span>
              <span className="text-xs font-mono font-bold text-white">{waterMl} / {targetWaterMl} mL</span>
            </div>

            <div className="mt-3 w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-cyan-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${waterPct}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">{waterPct}% of daily hydration target achieved</p>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
            <button
              onClick={() => handleAddWater(250)}
              className="flex-1 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1"
            >
              <Plus className="w-3 h-3" /> 250 mL
            </button>
            <button
              onClick={() => handleAddWater(500)}
              className="flex-1 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1"
            >
              <Plus className="w-3 h-3" /> 500 mL
            </button>
          </div>
        </div>

        {/* Physical Movement */}
        <div className="p-5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Flame className="w-4 h-4" />
                Active Movement
              </span>
              <span className="text-xs font-mono font-bold text-white">{activeMinutes} mins</span>
            </div>
            <p className="text-2xl font-black font-mono text-white mt-1">45 / 30 <span className="text-xs text-slate-400 font-sans">min goal</span></p>
            <p className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" /> +15 min above WHO cardiovascular target
            </p>
          </div>
          <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-400">
            Synchronized from Google Health Connect Wear OS
          </div>
        </div>

        {/* Circadian Sleep Hygiene */}
        <div className="p-5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Moon className="w-4 h-4" />
                Sleep Hygiene
              </span>
              <span className="text-xs font-mono font-bold text-indigo-400">{sleepScore}/100</span>
            </div>
            <p className="text-2xl font-black font-mono text-white mt-1">7.7 <span className="text-xs text-slate-400 font-sans">hours restorative</span></p>
            <p className="text-[10px] text-indigo-300 mt-1">Consistent bedtime within 22-min delta</p>
          </div>
          <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-400">
            REM: 1h 48m • Deep Sleep: 1h 32m
          </div>
        </div>

        {/* Caffeine & Nervous System Balance */}
        <div className="p-5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
                <Coffee className="w-4 h-4" />
                Caffeine Exposure
              </span>
              <span className="text-xs font-mono font-bold text-white">{caffeineMg} mg</span>
            </div>
            <p className="text-2xl font-black font-mono text-white mt-1">{caffeineMg} <span className="text-xs text-slate-400 font-sans">/ 300 mg max</span></p>
            <p className="text-[10px] text-slate-400 mt-1">Last cup logged at 10:15 AM (Safe for sleep latency)</p>
          </div>
          <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
            <button
              onClick={() => handleLogCaffeine(80)}
              className="w-full py-1.5 bg-orange-500/20 hover:bg-orange-500/30 text-orange-300 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1"
            >
              <Plus className="w-3 h-3" /> Log Espresso (80mg)
            </button>
          </div>
        </div>
      </div>

      {/* Daily Habits Checklist & Nutrition Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Habit Checklist */}
        <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-bold text-white">Daily Preventive Health Habits</h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Auto-Synced</span>
          </div>

          <div className="space-y-2.5">
            {habits.map((habit) => (
              <div
                key={habit.id}
                onClick={() => toggleHabit(habit.id)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                  habit.done
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-white'
                    : 'bg-slate-950 border-slate-800/80 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                      habit.done
                        ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                        : 'border-slate-700'
                    }`}
                  >
                    {habit.done && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <span className={`text-xs ${habit.done ? 'line-through text-slate-300' : 'text-slate-200'}`}>
                    {habit.title}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Nutritional & Anti-Oxidant Focus */}
        <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold text-white">Atmospheric Defense Nutrition</h2>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
              High Antioxidant Focus
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            When atmospheric particulate matter (PM2.5) or ozone levels are elevated, diet rich in polyphenols, sulforaphane, and omega-3 fatty acids neutralizes systemic reactive oxygen species (ROS).
          </p>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-start gap-3">
              <span className="text-lg">🫐</span>
              <div>
                <p className="font-bold text-white">Flavonoids & Anthocyanins</p>
                <p className="text-[11px] text-slate-400">Blueberries, dark leafy greens, green tea. Protects vascular endothelium against air-borne particulate inflammation.</p>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-start gap-3">
              <span className="text-lg">🥦</span>
              <div>
                <p className="font-bold text-white">Broccoli Sprouts & Sulforaphane</p>
                <p className="text-[11px] text-slate-400">Upregulates Phase II detoxification enzymes; facilitates excretion of inhaled benzene and acrolein by up to 61%.</p>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-start gap-3">
              <span className="text-lg">🐟</span>
              <div>
                <p className="font-bold text-white">Omega-3 EPA/DHA Marine Lipids</p>
                <p className="text-[11px] text-slate-400">Salmon, walnuts, flaxseed. Attenuates adverse heart rate variability (HRV) reductions induced by PM2.5.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
