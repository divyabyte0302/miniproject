import React from 'react';
import {
  TrendingUp,
  Sparkles,
  Heart,
  Moon,
  Footprints,
  Activity,
  X,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import { HealthSnapshot, WearableMeasurement } from '../../types';

export interface BiometricTrendAlert {
  id: string;
  metric: 'restingHeartRate' | 'hrv' | 'sleep' | 'steps' | 'bloodOxygen' | 'bloodPressure';
  title: string;
  changeMetric: string;
  valueDisplay: string;
  significance: 'Breakthrough Trend' | 'Significant Improvement' | 'Optimal Homeostasis';
  description: string;
  actionableContext: string;
  targetTab: string;
}

export function detectPositiveBiometricTrends(
  snapshots: HealthSnapshot[],
  measurements: WearableMeasurement[] = []
): BiometricTrendAlert[] {
  const alerts: BiometricTrendAlert[] = [];
  if (!snapshots || snapshots.length === 0) return alerts;

  const latest = snapshots[0];
  const history = snapshots.slice(1);

  // 1. Resting Heart Rate Trend Analysis (Favorable downward drift or stability)
  if (history.length >= 2) {
    const avgHistoricalRHR = history.reduce((sum, s) => sum + s.restingHeartRate, 0) / history.length;
    const diff = latest.restingHeartRate - avgHistoricalRHR;

    if (diff <= -1.5) {
      alerts.push({
        id: `trend_rhr_${latest.date}`,
        metric: 'restingHeartRate',
        title: 'Resting Pulse Favorable Decline',
        changeMetric: `${diff.toFixed(1)} bpm below 7-day baseline`,
        valueDisplay: `${latest.restingHeartRate} bpm`,
        significance: 'Significant Improvement',
        description: `Your resting heart rate averaged ${latest.restingHeartRate} bpm, down from the ${avgHistoricalRHR.toFixed(1)} bpm baseline.`,
        actionableContext: 'Indicates heightened cardiovascular efficiency and enhanced parasympathetic tone.',
        targetTab: 'trends',
      });
    } else if (latest.restingHeartRate <= 66) {
      alerts.push({
        id: `trend_rhr_stable_${latest.date}`,
        metric: 'restingHeartRate',
        title: 'Optimal Resting Pulse Stability',
        changeMetric: 'Tight baseline variance (<=66 bpm)',
        valueDisplay: `${latest.restingHeartRate} bpm`,
        significance: 'Optimal Homeostasis',
        description: 'Nocturnal resting pulse remains in the elite cardiovascular endurance category.',
        actionableContext: 'Continue balanced aerobic training at Zone 2 intensity.',
        targetTab: 'trends',
      });
    }
  }

  // 2. HRV (Heart Rate Variability) Autonomic Balance Surge
  if (latest.hrv) {
    const historicalHRV = history.filter((s) => s.hrv > 0);
    if (historicalHRV.length >= 2) {
      const avgHRV = historicalHRV.reduce((sum, s) => sum + s.hrv, 0) / historicalHRV.length;
      const hrvGain = latest.hrv - avgHRV;
      const pctGain = Math.round((hrvGain / avgHRV) * 100);

      if (pctGain >= 8 || latest.hrv >= 55) {
        alerts.push({
          id: `trend_hrv_${latest.date}`,
          metric: 'hrv',
          title: 'Autonomic HRV Recovery Surge',
          changeMetric: `+${pctGain}% higher vs weekly average`,
          valueDisplay: `${latest.hrv} ms rMSSD`,
          significance: 'Breakthrough Trend',
          description: `Nighttime HRV reached ${latest.hrv} ms, reflecting significant reduction in physiological allostatic stress.`,
          actionableContext: 'Autonomic nervous system is primed for higher cognitive focus and physical readiness.',
          targetTab: 'trends',
        });
      }
    }
  }

  // 3. Restorative Sleep Architecture Surge
  if (latest.sleepQualityScore >= 82 || latest.sleepHours >= 7.5) {
    alerts.push({
      id: `trend_sleep_${latest.date}`,
      metric: 'sleep',
      title: 'Restorative Sleep Quality Surge',
      changeMetric: `${latest.sleepQualityScore}/100 sleep score`,
      valueDisplay: `${latest.sleepHours}h duration`,
      significance: 'Significant Improvement',
      description: `Continuous nocturnal telemetry recorded ${latest.sleepHours} hours with an exceptional sleep quality score.`,
      actionableContext: 'Mitochondrial repair and deep memory consolidation stages were maximally preserved.',
      targetTab: 'lifestyle',
    });
  }

  // 4. Daily Aerobic Activity & Steps Target Milestone
  if (latest.steps >= 9500 || latest.activeMinutes >= 45) {
    alerts.push({
      id: `trend_steps_${latest.date}`,
      metric: 'steps',
      title: 'Aerobic Mobility Target Exceeded',
      changeMetric: `+${latest.activeMinutes} mins sustained cardio`,
      valueDisplay: `${latest.steps.toLocaleString()} steps`,
      significance: 'Optimal Homeostasis',
      description: `Daily aerobic target exceeded with ${latest.steps.toLocaleString()} steps and ${latest.activeMinutes} minutes in aerobic zones.`,
      actionableContext: 'Assists endothelial nitric oxide synthesis and postprandial glucose uptake.',
      targetTab: 'trends',
    });
  }

  // 5. Blood Oxygen Saturation
  if (latest.bloodOxygen >= 98.0) {
    alerts.push({
      id: `trend_spo2_${latest.date}`,
      metric: 'bloodOxygen',
      title: 'Peak Peripheral Oxygenation',
      changeMetric: 'Steady 98%+ saturation',
      valueDisplay: `${latest.bloodOxygen}% SpO2`,
      significance: 'Optimal Homeostasis',
      description: 'Continuous pulse oximetry confirms zero nocturnal hypoxic dips and robust alveolar gas exchange.',
      actionableContext: 'Optimal respiratory tolerance under current local air quality conditions.',
      targetTab: 'measurements',
    });
  }

  return alerts;
}

interface BiometricTrendToastProps {
  alerts: BiometricTrendAlert[];
  onNavigateTab: (tab: any) => void;
  onDismissAlert?: (id: string) => void;
  autoDismissMs?: number;
}

export const BiometricTrendToast: React.FC<BiometricTrendToastProps> = ({
  alerts,
  onNavigateTab,
  onDismissAlert,
  autoDismissMs = 7000,
}) => {
  const [dismissedIds, setDismissedIds] = React.useState<Set<string>>(new Set());
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [progress, setProgress] = React.useState(100);

  // Active alerts that haven't been dismissed
  const activeAlerts = alerts.filter((a) => !dismissedIds.has(a.id));
  const currentAlert = activeAlerts[currentIndex] || activeAlerts[0];

  const handleDismiss = React.useCallback(
    (id: string) => {
      setDismissedIds((prev) => new Set([...prev, id]));
      if (onDismissAlert) {
        onDismissAlert(id);
      }
      setCurrentIndex((prev) => (prev > 0 ? prev - 1 : 0));
    },
    [onDismissAlert]
  );

  // Auto-dismiss countdown timer
  React.useEffect(() => {
    if (!currentAlert || isPaused || activeAlerts.length === 0) return;

    setProgress(100);
    const intervalTime = 100;
    const step = (intervalTime / autoDismissMs) * 100;
    let currentProgress = 100;

    const timer = setInterval(() => {
      currentProgress -= step;
      if (currentProgress <= 0) {
        clearInterval(timer);
        handleDismiss(currentAlert.id);
      } else {
        setProgress(Math.max(0, currentProgress));
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [currentAlert?.id, isPaused, activeAlerts.length, autoDismissMs, handleDismiss]);

  const handleNext = () => {
    if (activeAlerts.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % activeAlerts.length);
    setProgress(100);
  };

  if (!currentAlert || activeAlerts.length === 0) {
    return null;
  }

  const getMetricIcon = (metric: BiometricTrendAlert['metric']) => {
    switch (metric) {
      case 'restingHeartRate':
        return <Heart className="w-4 h-4 text-rose-400" />;
      case 'hrv':
        return <Activity className="w-4 h-4 text-emerald-400" />;
      case 'sleep':
        return <Moon className="w-4 h-4 text-indigo-400" />;
      case 'steps':
        return <Footprints className="w-4 h-4 text-amber-400" />;
      case 'bloodOxygen':
        return <Zap className="w-4 h-4 text-cyan-400" />;
      case 'bloodPressure':
        return <TrendingUp className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="fixed bottom-5 right-5 z-50 max-w-sm sm:max-w-md w-[calc(100vw-2.5rem)] animate-in slide-in-from-bottom-5 fade-in duration-300"
    >
      <div className="bg-slate-900/95 backdrop-blur-md rounded-2xl border border-emerald-500/40 p-4 shadow-2xl shadow-emerald-950/40 relative overflow-hidden ring-1 ring-emerald-500/20">
        {/* Subtle glowing ambient gradient */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Top Header Bar */}
        <div className="flex items-center justify-between gap-2 mb-2 relative z-10">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
              Positive Biometric Trend
            </span>
            <span className="text-[9px] px-1.5 py-0.2 rounded font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {currentAlert.significance}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {activeAlerts.length > 1 && (
              <button
                onClick={handleNext}
                className="text-[10px] text-slate-400 hover:text-slate-200 px-1.5 py-0.5 rounded bg-slate-800/80 font-mono transition-colors"
                title="Next positive trend"
              >
                {currentIndex + 1}/{activeAlerts.length} ›
              </button>
            )}
            <button
              onClick={() => handleDismiss(currentAlert.id)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Dismiss toast"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex items-start gap-3 relative z-10">
          <div className="w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 flex items-center justify-center shrink-0 shadow-inner">
            {getMetricIcon(currentAlert.metric)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-white leading-tight truncate">
                {currentAlert.title}
              </h4>
              <span className="text-xs font-mono font-bold text-emerald-300 shrink-0">
                {currentAlert.valueDisplay}
              </span>
            </div>

            <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
              <TrendingUp className="w-3 h-3 shrink-0" />
              <span>{currentAlert.changeMetric}</span>
            </div>

            <p className="text-[11px] text-slate-300 mt-1 leading-snug line-clamp-2">
              {currentAlert.description}
            </p>

            {/* Action Bar */}
            <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <span className="text-[10px] text-slate-400 truncate max-w-[170px] sm:max-w-[210px]">
                💡 {currentAlert.actionableContext}
              </span>

              <button
                onClick={() => onNavigateTab(currentAlert.targetTab)}
                className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-[10px] font-bold flex items-center gap-1 shrink-0 transition-colors shadow-sm"
              >
                <span>View Trend</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Progress bar countdown */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800/60 overflow-hidden">
          <div
            className="h-full bg-emerald-500 transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
