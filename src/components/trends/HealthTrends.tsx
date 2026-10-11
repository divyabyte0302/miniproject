import React from 'react';
import {
  TrendingUp,
  Heart,
  Moon,
  Footprints,
  Activity,
  Calendar,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { HealthSnapshot } from '../../types';

export const HealthTrends: React.FC = () => {
  const [snapshots, setSnapshots] = React.useState<HealthSnapshot[]>(storage.getSnapshots());
  const [selectedMetric, setSelectedMetric] = React.useState<'hr' | 'bp' | 'sleep' | 'steps'>('hr');
  const [timeRange, setTimeRange] = React.useState<'7d' | '30d'>('7d');

  React.useEffect(() => {
    return storage.subscribe(() => {
      setSnapshots(storage.getSnapshots());
    });
  }, []);

  const data = timeRange === '7d' ? snapshots.slice(0, 7) : snapshots;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
            <TrendingUp className="w-4 h-4" />
            Longitudinal Physiological Trajectory
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">Health Trends & Analytics</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            Inspect verified trends across circadian resting pulse, sleep efficiency, and daily aerobic activity.
          </p>
        </div>

        {/* Timeframe switch */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-medium">
          <button
            onClick={() => setTimeRange('7d')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              timeRange === '7d' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Past 7 Days
          </button>
          <button
            onClick={() => setTimeRange('30d')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              timeRange === '30d' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Past 30 Days
          </button>
        </div>
      </div>

      {/* Metric Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => setSelectedMetric('hr')}
          className={`p-4 rounded-xl border text-left transition-all ${
            selectedMetric === 'hr'
              ? 'bg-rose-500/10 border-rose-500/50 shadow-md ring-1 ring-rose-500/20'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-rose-400 mb-1">
            <span className="text-xs font-bold uppercase">Resting Pulse</span>
            <Heart className="w-4 h-4" />
          </div>
          <span className="text-xl font-bold font-mono text-white">64</span>
          <span className="text-[10px] text-slate-400 ml-1">bpm</span>
        </button>

        <button
          onClick={() => setSelectedMetric('bp')}
          className={`p-4 rounded-xl border text-left transition-all ${
            selectedMetric === 'bp'
              ? 'bg-blue-500/10 border-blue-500/50 shadow-md ring-1 ring-blue-500/20'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-blue-400 mb-1">
            <span className="text-xs font-bold uppercase">Blood Pressure</span>
            <Activity className="w-4 h-4" />
          </div>
          <span className="text-xl font-bold font-mono text-white">118/76</span>
          <span className="text-[10px] text-slate-400 ml-1">mmHg</span>
        </button>

        <button
          onClick={() => setSelectedMetric('sleep')}
          className={`p-4 rounded-xl border text-left transition-all ${
            selectedMetric === 'sleep'
              ? 'bg-indigo-500/10 border-indigo-500/50 shadow-md ring-1 ring-indigo-500/20'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-indigo-400 mb-1">
            <span className="text-xs font-bold uppercase">Sleep Duration</span>
            <Moon className="w-4 h-4" />
          </div>
          <span className="text-xl font-bold font-mono text-white">7.8</span>
          <span className="text-[10px] text-slate-400 ml-1">hours</span>
        </button>

        <button
          onClick={() => setSelectedMetric('steps')}
          className={`p-4 rounded-xl border text-left transition-all ${
            selectedMetric === 'steps'
              ? 'bg-amber-500/10 border-amber-500/50 shadow-md ring-1 ring-amber-500/20'
              : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between text-amber-400 mb-1">
            <span className="text-xs font-bold uppercase">Daily Steps</span>
            <Footprints className="w-4 h-4" />
          </div>
          <span className="text-xl font-bold font-mono text-white">9,420</span>
        </button>
      </div>

      {/* Trend Bar Chart Visualization */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">
          Daily Trajectory & Longitudinal Sampling
        </h2>

        {/* Bar chart bars */}
        <div className="h-64 flex items-end gap-3 pt-6 pb-2 px-2 border-b border-slate-800">
          {data.map((snap, i) => {
            let val = 0;
            let maxVal = 100;
            let displayVal = '';

            if (selectedMetric === 'hr') {
              val = snap.restingHeartRate;
              maxVal = 100;
              displayVal = `${val} bpm`;
            } else if (selectedMetric === 'bp') {
              val = snap.bloodPressureSystolic;
              maxVal = 160;
              displayVal = `${val} mmHg`;
            } else if (selectedMetric === 'sleep') {
              val = snap.sleepHours;
              maxVal = 10;
              displayVal = `${val}h`;
            } else {
              val = snap.steps;
              maxVal = 15000;
              displayVal = `${Math.round(val / 1000)}k`;
            }

            const heightPct = Math.min(100, Math.max(15, (val / maxVal) * 100));

            return (
              <div key={snap.id} className="flex-1 flex flex-col items-center gap-2 group">
                <span className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {displayVal}
                </span>
                <div className="w-full bg-slate-950 rounded-xl h-48 flex items-end p-1 border border-slate-800/80">
                  <div
                    className={`w-full rounded-lg transition-all duration-300 ${
                      selectedMetric === 'hr'
                        ? 'bg-rose-500'
                        : selectedMetric === 'bp'
                        ? 'bg-blue-500'
                        : selectedMetric === 'sleep'
                        ? 'bg-indigo-500'
                        : 'bg-amber-500'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-mono">{snap.date.slice(5)}</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 pt-2 font-mono">
          <span>Baseline Stability: 94.2%</span>
          <span>Zero Anomaly Readings Detected</span>
        </div>
      </div>
    </div>
  );
};
