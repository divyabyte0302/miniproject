import React from 'react';
import {
  Activity,
  BrainCircuit,
  Clock,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Flame,
  Droplets,
  Wind,
  Heart,
  Sparkles,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { DigitalTwinService } from '../../services/digitalTwinService';
import { LifeRiskScoreData, MLRiskForecast, HealthSnapshot, EnvironmentalMeasurement } from '../../types';

export const MLRiskPredictionView: React.FC = () => {
  const [snapshot] = React.useState<HealthSnapshot>(storage.getLatestSnapshot());
  const [environment] = React.useState<EnvironmentalMeasurement>(storage.getEnvironment());
  const [selectedHorizon, setSelectedHorizon] = React.useState<1 | 6 | 12 | 24>(6);

  const lifeRisk: LifeRiskScoreData = DigitalTwinService.computeLifeRiskScore(snapshot, environment);
  const forecasts = DigitalTwinService.getMLRiskForecasts(environment);
  const currentForecast: MLRiskForecast = forecasts[selectedHorizon];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-1">
              <BrainCircuit className="w-4 h-4 text-cyan-400" />
              Machine Learning Predictive Intelligence & Fusion
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              Life Risk Score & Future Risk Horizons
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Fuses wearable biometrics with atmospheric dynamics using Random Forest and XGBoost ensembles to predict health risks across 1h, 6h, 12h, and 24h horizons before symptoms emerge.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">Ensemble Status:</span>
            <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
              Online (F1 = 0.94)
            </span>
          </div>
        </div>
      </div>

      {/* 1. Life Risk Score (Health-Environment Fusion Model) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Overall Life Risk Score Card */}
        <div className="lg:col-span-5 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Health–Environment Fusion Score
              </span>
              <span className="text-[10px] font-mono text-slate-400">Slide 2 & 10 Architecture</span>
            </div>

            <div className="py-6 text-center space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                Dynamic Life Risk Score
              </span>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-5xl font-black font-mono text-white tracking-tight">
                  {lifeRisk.overallScore}
                </span>
                <span className="text-slate-400 font-medium text-lg">/ 100</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                <ShieldCheck className="w-4 h-4" />
                <span>Risk Level: {lifeRisk.riskCategory}</span>
              </div>
            </div>

            {/* Fusion Component Weights */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs">
              <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                Mathematical Fusion Decomposition:
              </span>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300">
                {lifeRisk.fusionFormula}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-1 font-mono text-[10px]">
                <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/80">
                  <span className="text-slate-400 block">Vitals α</span>
                  <span className="font-bold text-emerald-400">38%</span>
                </div>
                <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/80">
                  <span className="text-slate-400 block">Atmosphere β</span>
                  <span className="font-bold text-cyan-300">42%</span>
                </div>
                <div className="p-2 bg-slate-950 rounded-lg border border-slate-800/80">
                  <span className="text-slate-400 block">Mobility γ</span>
                  <span className="font-bold text-amber-400">20%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Explainable Factors Behind Score */}
        <div className="lg:col-span-7 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              Explainable Risk Factors & Modulators ({lifeRisk.explainableFactors.length})
            </h2>
            <span className="text-[10px] font-mono text-slate-500">Transparent AI Formulation</span>
          </div>

          <div className="space-y-3">
            {lifeRisk.explainableFactors.map((f, i) => (
              <div
                key={i}
                className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{f.factor}</span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        f.isProtective ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {f.contribution}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{f.description}</p>
                </div>

                <div className="shrink-0 mt-0.5">
                  {f.isProtective ? (
                    <TrendingDown className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <TrendingUp className="w-4 h-4 text-rose-400" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Machine Learning Time Horizon Risk Prediction (1h, 6h, 12h, 24h) */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block mb-0.5">
              Machine Learning Predictive Horizon
            </span>
            <h2 className="text-base font-bold text-white">
              Future Risk Forecasting (1, 6, 12 & 24 Hours)
            </h2>
          </div>

          {/* Time Horizon Selector Tabs */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
            {([1, 6, 12, 24] as (1 | 6 | 12 | 24)[]).map((h) => (
              <button
                key={h}
                onClick={() => setSelectedHorizon(h)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  selectedHorizon === h
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                +{h} Hour{h > 1 ? 's' : ''}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Core Risk Probabilities Grid from Slides (Heat Stress, Dehydration, Respiratory, Cardiac) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Heat Stress */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium">Heat Stress Risk</span>
              <Flame className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              {currentForecast.heatStressProbability}%
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${currentForecast.heatStressProbability}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 block">Peak Temp: {currentForecast.predictedTemperaturePeakC}°C</span>
          </div>

          {/* 2. Dehydration */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium">Dehydration Risk</span>
              <Droplets className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              {currentForecast.dehydrationProbability}%
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-cyan-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${currentForecast.dehydrationProbability}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 block">Sweat loss model active</span>
          </div>

          {/* 3. Respiratory Problems */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium">Respiratory Irritation</span>
              <Wind className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              {currentForecast.respiratoryIrritationProbability}%
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-purple-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${currentForecast.respiratoryIrritationProbability}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 block">Forecast AQI: {currentForecast.predictedAqiPeak}</span>
          </div>

          {/* 4. Cardiac Surge */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium">Cardiovascular Strain</span>
              <Heart className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              {currentForecast.cardiacSurgeProbability}%
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-rose-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${currentForecast.cardiacSurgeProbability}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 block">Autonomic vagal tone buffered</span>
          </div>
        </div>

        {/* 3. Proactive Prevention Coach (Slide 9 & 11) */}
        <div className="p-5 bg-gradient-to-r from-cyan-950/40 via-slate-950 to-slate-950 rounded-2xl border border-cyan-800/40 space-y-3">
          <div className="flex items-center gap-2 text-cyan-400">
            <Sparkles className="w-4 h-4" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              Prevention Coach — Actions Before an Emergency Develops
            </h3>
          </div>

          <p className="text-xs text-slate-200 leading-relaxed font-semibold">
            {currentForecast.preventiveActionNotice}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
            {currentForecast.recommendedPreventions.map((action, idx) => (
              <div
                key={idx}
                className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-slate-300 flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-[11px] leading-relaxed">{action}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 text-[10px] text-slate-500 font-mono">
            Model Engine: {currentForecast.mlModelDetails}
          </div>
        </div>
      </div>
    </div>
  );
};
