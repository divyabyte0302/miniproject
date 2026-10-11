import React from 'react';
import {
  User,
  Heart,
  Wind,
  Droplets,
  Thermometer,
  Sparkles,
  Activity,
  Sliders,
  ShieldCheck,
  AlertTriangle,
  Zap,
  RefreshCw,
  Clock,
  ArrowRight,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { DigitalTwinService } from '../../services/digitalTwinService';
import { DigitalTwinState, HealthSnapshot, EnvironmentalMeasurement } from '../../types';

export const PersonalAIDigitalTwin: React.FC = () => {
  const [snapshot] = React.useState<HealthSnapshot>(storage.getLatestSnapshot());
  const [environment, setEnvironment] = React.useState<EnvironmentalMeasurement>(storage.getEnvironment());
  const [simTemp, setSimTemp] = React.useState<number>(environment.temperatureC);
  const [simPm25, setSimPm25] = React.useState<number>(environment.pm25);

  // Compute Twin state dynamically based on simulation
  const simulatedEnv = { ...environment, temperatureC: simTemp, pm25: simPm25, aqi: Math.round(simPm25 * 3.8) };
  const twin: DigitalTwinState = DigitalTwinService.computeDigitalTwin(snapshot, simulatedEnv);

  const handleResetSim = () => {
    setSimTemp(environment.temperatureC);
    setSimPm25(environment.pm25);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
              <Zap className="w-4 h-4 text-emerald-400" />
              Continuous Computational Representation
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              Personal AI Digital Twin
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Your Digital Twin models how your personal physiology dynamically interacts with shifting ambient temperature, air quality, hydration reserves, and circadian sleep architecture.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Digital Twin Status: {twin.currentTwinStatus}</span>
          </div>
        </div>
      </div>

      {/* Main Avatar & Biometric Resilience Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Visual Human Avatar Hologram & Core Resilience Metrics */}
        <div className="lg:col-span-5 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Biological Digital Twin
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                  Bio-Age: {twin.biologicalAge} yrs
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Chronological: {twin.chronologicalAge}</span>
            </div>

            {/* Futuristic Bio-Avatar Graphic */}
            <div className="my-6 relative flex items-center justify-center">
              {/* Outer Pulsing Aura */}
              <div className="w-48 h-48 rounded-full border border-emerald-500/30 bg-emerald-500/5 flex items-center justify-center relative animate-pulse">
                {/* Secondary Ring */}
                <div className="w-36 h-36 rounded-full border border-cyan-500/40 bg-cyan-500/10 flex items-center justify-center relative">
                  {/* Central Silhouette Icon */}
                  <div className="w-24 h-24 rounded-full bg-slate-950 border-2 border-emerald-400 flex items-center justify-center shadow-xl shadow-emerald-500/20">
                    <User className="w-12 h-12 text-emerald-400" />
                  </div>
                </div>

                {/* Floating Bio-Indicators */}
                <div className="absolute top-1 left-2 bg-slate-950/90 border border-slate-800 px-2 py-1 rounded-lg text-[9px] font-mono text-emerald-400">
                  HR: {snapshot.restingHeartRate} bpm
                </div>
                <div className="absolute bottom-1 right-2 bg-slate-950/90 border border-slate-800 px-2 py-1 rounded-lg text-[9px] font-mono text-cyan-300">
                  SpO2: {snapshot.bloodOxygen}%
                </div>
                <div className="absolute top-1 right-2 bg-slate-950/90 border border-slate-800 px-2 py-1 rounded-lg text-[9px] font-mono text-indigo-400">
                  Sleep: {snapshot.sleepHours}h
                </div>
              </div>
            </div>

            {/* Composite Stability Gauge */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-bold">Composite System Stability</span>
                <span className="text-emerald-400 font-bold font-mono text-sm">
                  {twin.compositeStabilityScore} / 100
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${twin.compositeStabilityScore}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400">
                Calculated via health-environment fusion weights: 35% Cardiovascular, 25% Respiratory, 20% Thermoregulatory, 20% Sleep architecture.
              </p>
            </div>
          </div>

          {/* Environmental Stress Simulator (Interactive) */}
          <div className="pt-4 border-t border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                Live Stress Simulator
              </span>
              <button
                onClick={handleResetSim}
                className="text-[10px] text-slate-400 hover:text-emerald-400 flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Reset Ambient
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Simulated Ambient Temperature:</span>
                  <span className="font-mono text-white font-bold">{simTemp.toFixed(1)} °C</span>
                </div>
                <input
                  type="range"
                  min="12"
                  max="42"
                  step="0.5"
                  value={simTemp}
                  onChange={(e) => setSimTemp(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Simulated Ambient PM2.5 Particulate:</span>
                  <span className="font-mono text-white font-bold">{simPm25.toFixed(1)} ug/m³</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="85"
                  step="1"
                  value={simPm25}
                  onChange={(e) => setSimPm25(Number(e.target.value))}
                  className="w-full accent-rose-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (7 cols): Organ System Decomposition */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              Organ System Real-Time Responses ({twin.systemResponses.length})
            </h2>
            <span className="text-[10px] font-mono text-slate-500">
              Bi-directional Health-Environment Synchrony
            </span>
          </div>

          <div className="space-y-3">
            {twin.systemResponses.map((item, idx) => (
              <div
                key={idx}
                className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-md space-y-2 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{item.system}</span>
                      <span className="text-[10px] text-slate-400 font-mono">({item.organ})</span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                      {item.environmentalImpact}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-sm font-bold font-mono ${
                        item.healthScore >= 80
                          ? 'text-emerald-400'
                          : item.healthScore >= 60
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {item.healthScore} / 100
                    </span>
                    <span className="text-[9px] uppercase block font-semibold text-slate-500 font-mono">
                      {item.trend}
                    </span>
                  </div>
                </div>

                {/* Progress Mini Bar */}
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.healthScore >= 80 ? 'bg-emerald-500' : item.healthScore >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                    }`}
                    style={{ width: `${item.healthScore}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Scientific Model Footnote */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              The Personal AI Digital Twin dynamically simulates bio-physiological compensation mechanisms under external atmospheric load. Used exclusively for preventive wellness modeling.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
