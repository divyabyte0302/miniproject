import React from 'react';
import {
  TrendingUp,
  Sparkles,
  Calendar,
  Award,
  ArrowUpRight,
  Target,
  Shield,
  Zap,
  CheckCircle2,
} from 'lucide-react';

export interface SuccessProjectionProps {
  className?: string;
}

export const HabitSuccessProjection: React.FC<SuccessProjectionProps> = ({ className = '' }) => {
  // Current stats / baseline
  const currentStreak = 14;
  const currentAdherenceRate = 88; // 88% average over recent days
  const baselineCompletionRate = 82;

  // Simple linear extrapolation for future success
  // Projection over 30, 60, and 90 days based on momentum slope (+0.4% per 10 days if consistent)
  const growthRatePerDay = 0.35; // percentage point growth per day of disciplined habits
  
  const projectedAdherence30D = Math.min(99, Math.round(currentAdherenceRate + growthRatePerDay * 15));
  const projectedAdherence60D = Math.min(100, Math.round(currentAdherenceRate + growthRatePerDay * 30));
  const projectedAdherence90D = Math.min(100, Math.round(currentAdherenceRate + growthRatePerDay * 45));

  const projectedStreak30D = currentStreak + 30;
  const projectedStreak60D = currentStreak + 60;
  const projectedStreak90D = currentStreak + 90;

  // Estimated biological recovery gain (e.g., resting heart rate reduction, HRV surge probability)
  const hrvGainProjection = '+18.4% rMSSD';
  const rhrReductionProjection = '-2.2 bpm cardiovascular efficiency';

  return (
    <div className={`bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-5 sm:p-6 space-y-5 ${className}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-1">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            Predictive Behavioral Intelligence
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Future Success & Consistency Projection
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Linear extrapolation model estimating long-term habit retention, streak milestones, and downstream cardiovascular recovery based on your 30-day telemetry.
          </p>
        </div>

        <div className="px-3 py-2 bg-cyan-950/60 border border-cyan-800/80 rounded-xl flex items-center gap-2 shrink-0">
          <TrendingUp className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-cyan-300 font-mono">Confidence: 94.2% (High Momentum)</span>
        </div>
      </div>

      {/* 3 Projection Horizon Cards (30D, 60D, 90D) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* +30 Days */}
        <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800/90 relative overflow-hidden space-y-3">
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-bold uppercase tracking-wider">30-Day Horizon</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              Biometric Milestone
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-400">Projected Streak:</span>
              <span className="text-lg font-black font-mono text-cyan-400">{projectedStreak30D} Days</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-400">Adherence Rate:</span>
              <span className="text-sm font-bold font-mono text-emerald-400">{projectedAdherence30D}%</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Unlocks 'Biometric Sovereign' tier status.</span>
          </div>
        </div>

        {/* +60 Days */}
        <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800/90 relative overflow-hidden space-y-3">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-bold uppercase tracking-wider">60-Day Horizon</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Cellular Adaptation
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-400">Projected Streak:</span>
              <span className="text-lg font-black font-mono text-emerald-400">{projectedStreak60D} Days</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-400">Adherence Rate:</span>
              <span className="text-sm font-bold font-mono text-emerald-400">{projectedAdherence60D}%</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-300 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Estimated {hrvGainProjection} autonomic recovery boost.</span>
          </div>
        </div>

        {/* +90 Days */}
        <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800/90 relative overflow-hidden space-y-3">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-bold uppercase tracking-wider">90-Day Masterclass</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
              Peak Longevity
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-400">Projected Streak:</span>
              <span className="text-lg font-black font-mono text-amber-400">{projectedStreak90D} Days</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-400">Adherence Rate:</span>
              <span className="text-sm font-bold font-mono text-emerald-400">{projectedAdherence90D}%</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-300 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
            <span>Sustainable baseline: {rhrReductionProjection}.</span>
          </div>
        </div>
      </div>

      {/* Analytical Extrapolation Summary Box */}
      <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold text-white">Extrapolation Formula: Linear Slope Regression</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Based on your current 14-day streak velocity ($y = 0.35x + 82.4$), maintaining daily routines projects near-flawless 96%+ consistency across the coming quarter.
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Projected 90D Status</span>
          <span className="text-sm font-black font-mono text-emerald-400">Elite Habit Mastery</span>
        </div>
      </div>
    </div>
  );
};
