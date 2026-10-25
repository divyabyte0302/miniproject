import React from 'react';
import { jsPDF } from 'jspdf';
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
  Download,
  FileText,
  Utensils,
  Trash2,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { HabitStreakTracker } from './HabitStreakTracker';
import { HabitStreakHistoryChart } from './HabitStreakHistoryChart';
import { HabitSuccessProjection } from './HabitSuccessProjection';
import { CommunityChallenges } from './CommunityChallenges';
import { CommunityActivityFeed } from './CommunityActivityFeed';
import { LifestyleReminderManager } from './LifestyleReminderManager';
import { NumericalHabitGoals } from './NumericalHabitGoals';
import { VoiceLifestyleLogger } from './VoiceLifestyleLogger';

export const LifestyleTracker: React.FC = () => {
  const [waterMl, setWaterMl] = React.useState(2250);
  const targetWaterMl = 3000;
  const [caffeineMg, setCaffeineMg] = React.useState(160);
  const [activeMinutes, setActiveMinutes] = React.useState(45);
  const [stressLevel, setStressLevel] = React.useState<'Low' | 'Moderate' | 'Elevated'>('Low');
  const [sleepScore] = React.useState(88);
  const [toast, setToast] = React.useState<string | null>(null);

  const [loggedMeals, setLoggedMeals] = React.useState<
    { id: string; name: string; mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'; calories: number; timestamp: string }[]
  >([
    { id: 'm1', name: 'Oatmeal with Berries & Almond Milk', mealType: 'Breakfast', calories: 340, timestamp: '08:15 AM' },
    { id: 'm2', name: 'Anti-Inflammatory Mediterranean Lunch', mealType: 'Lunch', calories: 480, timestamp: '01:10 PM' },
  ]);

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

  const handleVoiceLogMeal = (meal: { name: string; calories: number; mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' }) => {
    const newMeal = {
      id: `meal_${Date.now()}`,
      name: meal.name,
      mealType: meal.mealType,
      calories: meal.calories,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setLoggedMeals((prev) => [newMeal, ...prev]);
    storage.logAction('LIFESTYLE_LOG', 'nutrition', `${meal.calories} kcal`, `Logged ${meal.name} via Voice Input`);
    setToast(`🎙️ Voice Logged: ${meal.name} (${meal.calories} kcal)`);
    setTimeout(() => setToast(null), 3000);
  };

  const handleVoiceLogActivity = (activity: { name: string; durationMinutes: number; caloriesBurned?: number }) => {
    setActiveMinutes((prev) => prev + activity.durationMinutes);
    storage.logAction('LIFESTYLE_LOG', 'activity', `${activity.durationMinutes} mins`, `Logged ${activity.name} via Voice Input`);
    setToast(`🎙️ Voice Logged: +${activity.durationMinutes} mins active movement`);
    setTimeout(() => setToast(null), 3000);
  };

  const handleDeleteMeal = (id: string) => {
    setLoggedMeals((prev) => prev.filter((m) => m.id !== id));
    setToast('Meal entry removed');
    setTimeout(() => setToast(null), 2000);
  };

  const waterPct = Math.min(100, Math.round((waterMl / targetWaterMl) * 100));

  const handleExportPdf = () => {
    try {
      const doc = new jsPDF();
      const currentUser = storage.getUser();
      const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

      // Header background
      doc.setFillColor(15, 23, 42); // slate-900
      doc.rect(0, 0, 210, 42, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('LIFESPHERE 30-DAY HABIT & STREAK REPORT', 14, 22);

      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(`User: ${currentUser.fullName}  |  Generated: ${dateStr}  |  Module 14 Intelligence`, 14, 32);

      // Executive Summary
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text('Executive Summary & Consistency Telemetry', 14, 55);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('This clinical lifestyle report aggregates 30 consecutive days of continuous telemetry, tracking', 14, 63);
      doc.text('hydration, circadian sleep hygiene, physical movement, and daily preventive habits.', 14, 69);

      // KPI Box
      doc.setFillColor(241, 245, 249); // slate-100
      doc.roundedRect(14, 78, 182, 30, 3, 3, 'F');

      doc.setFont('helvetica', 'bold');
      doc.text('Current Streak:', 20, 88);
      doc.text('30-Day Adherence:', 90, 88);
      doc.text('Projected 90D Status:', 150, 88);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text('14 Days Active', 20, 96);
      doc.text('88.4% Average', 90, 96);
      doc.text('Elite Mastery', 150, 96);

      // Habits checklist
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text("Today's Preventive Health Habit Checklist", 14, 122);

      let y = 132;
      habits.forEach((h, idx) => {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(`${idx + 1}. ${h.title}`, 14, y);
        doc.setFont('helvetica', 'normal');
        doc.text(`[ ${h.done ? 'COMPLETED' : 'PENDING'} ]`, 160, y);
        y += 9;
      });

      // Future Success Projection section
      y += 8;
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text('Future Success & Linear Extrapolation Forecast', 14, y);

      y += 9;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('• Linear Regression Model: y = 0.35x + 82.4', 14, y);
      y += 6;
      doc.text('• Projected Adherence at +30 Days: 93.2% (Streak: 44 Days)', 14, y);
      y += 6;
      doc.text('• Projected Adherence at +90 Days: 98.5% (Streak: 104 Days - Sovereign Status)', 14, y);
      y += 6;
      doc.text('• Estimated Cardiovascular Gain: +18.4% rMSSD autonomic balance', 14, y);

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('LifeSphere AI Health Intelligence Engine — Confidential Clinical & Lifestyle Record', 14, 285);

      doc.save('lifesphere_habit_streak_report.pdf');
      setToast('Successfully exported 30-day habit trend report as PDF!');
      setTimeout(() => setToast(null), 3500);
    } catch (err: any) {
      setToast(`PDF export error: ${err?.message || 'Failed to generate PDF'}`);
      setTimeout(() => setToast(null), 3500);
    }
  };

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

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            {/* Export to PDF Button */}
            <button
              onClick={handleExportPdf}
              className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg active:scale-95"
              title="Generate and download 30-day habit trend report PDF"
            >
              <Download className="w-4 h-4" />
              <span>Export PDF Report</span>
            </button>

            <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-center min-w-[160px]">
              <span className="text-[10px] text-slate-400 uppercase font-mono block">Habits Adherence</span>
              <span className="text-2xl font-black font-mono text-emerald-400">
                {Math.round((habits.filter((h) => h.done).length / habits.length) * 100)}%
              </span>
              <span className="text-[10px] text-slate-400 block">4 of 5 Complete Today</span>
            </div>
          </div>
        </div>
      </div>

      {/* Voice-to-Text Natural Language Command Interface */}
      <VoiceLifestyleLogger
        onLogMeal={handleVoiceLogMeal}
        onLogWater={handleAddWater}
        onLogActivity={handleVoiceLogActivity}
        onLogCaffeine={handleLogCaffeine}
      />

      {/* Today's Logged Meals & Nutrition Summary */}
      <div className="p-6 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Utensils className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-white">Today's Logged Meals & Nutrition</h2>
              <p className="text-xs text-slate-400">Logged via voice commands and manual entries</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Daily Intake</span>
            <span className="text-xl font-black font-mono text-amber-400">
              {loggedMeals.reduce((acc, m) => acc + m.calories, 0)} <span className="text-xs">kcal</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {loggedMeals.map((meal) => (
            <div
              key={meal.id}
              className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between gap-3"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 text-[9px] font-bold font-mono uppercase rounded ${
                      meal.mealType === 'Breakfast'
                        ? 'bg-amber-500/20 text-amber-300'
                        : meal.mealType === 'Lunch'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : meal.mealType === 'Dinner'
                        ? 'bg-indigo-500/20 text-indigo-300'
                        : 'bg-cyan-500/20 text-cyan-300'
                    }`}
                  >
                    {meal.mealType}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">{meal.timestamp}</span>
                </div>
                <h3 className="text-xs font-bold text-white truncate max-w-[200px]">{meal.name}</h3>
                <span className="text-xs font-mono font-bold text-amber-400 block">{meal.calories} kcal</span>
              </div>

              <button
                onClick={() => handleDeleteMeal(meal.id)}
                className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                title="Remove meal entry"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Habit Streak Gamification (Flame Icons, Day Counts, Medication & Wellness Streaks) */}
      <HabitStreakTracker />

      {/* Daily Habit Logging Push & Toast Reminders */}
      <LifestyleReminderManager />

      {/* Numerical Daily Goals & Progress Bars */}
      <NumericalHabitGoals />

      {/* 30-Day Historical Habit Streak Progress Chart via Recharts */}
      <HabitStreakHistoryChart />

      {/* Future Success & Extrapolation Projection */}
      <HabitSuccessProjection />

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

      {/* Community Challenges & Peer Leaderboards */}
      <CommunityChallenges />

      {/* Community Activity Feed & Milestone Cheers */}
      <CommunityActivityFeed />
    </div>
  );
};
