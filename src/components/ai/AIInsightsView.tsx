import React from 'react';
import {
  BrainCircuit,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  UtensilsCrossed,
  Heart,
  TrendingUp,
  Moon,
  Info,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { AIInsight, PersonalizedPlan, ConsentSettings } from '../../types';

export const AIInsightsView: React.FC = () => {
  const [insights, setInsights] = React.useState<AIInsight[]>(storage.getInsights());
  const [plan, setPlan] = React.useState<PersonalizedPlan>(storage.getPlan());
  const [consent, setConsent] = React.useState<ConsentSettings>(storage.getConsent());

  React.useEffect(() => {
    return storage.subscribe(() => {
      setInsights(storage.getInsights());
      setPlan(storage.getPlan());
      setConsent(storage.getConsent());
    });
  }, []);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
          <BrainCircuit className="w-4 h-4" />
          Explainable Preventive Intelligence Engine
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-white">AI-Assisted Health Observations</h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-2xl">
          LifeSphere AI operates under strict clinical boundaries: every generated pattern discloses the exact input telemetry, temporal period, evidence, uncertainty boundaries, and mechanistic rationale.
        </p>

        {/* Anti-Hallucination & Non-Diagnostic Guardrail Notice (Prompt 9) */}
        <div className="mt-4 p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-white uppercase text-[10px] tracking-wider">
              Mandatory Guardrail Contract
            </span>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              This engine produces <span className="text-emerald-400 font-semibold">AI-Assisted Insights</span>, not Medical Diagnoses. It never prescribes drugs, nor advises discontinuing medications. If telemetry is sparse, it transparently returns an "Insufficient Data" notification.
            </p>
          </div>
        </div>
      </div>

      {/* Consent Paused Alert if AI processing is off */}
      {!consent.aiProcessing && (
        <div className="p-6 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-center space-y-2">
          <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
          <h2 className="text-base font-bold text-white">AI Processing Paused by User Consent</h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto">
            You have revoked consent for AI processing. In accordance with zero-trust privacy rules, algorithmic inference is immediately suspended.
          </p>
        </div>
      )}

      {/* AI Insights List (Prompt 9) */}
      {consent.aiProcessing && (
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider px-1">
            Active Longitudinal Observations ({insights.length})
          </h2>

          <div className="space-y-4">
            {insights.map((ins) => (
              <div
                key={ins.id}
                className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4"
              >
                {/* Insight Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {ins.category}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">Time Window: {ins.timePeriod}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      Uncertainty: {ins.uncertainty.split(' ')[0]}
                    </span>
                    <span className="text-slate-500">{new Date(ins.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Title & Observation */}
                <div>
                  <h3 className="text-base font-bold text-white mb-1.5">{ins.title}</h3>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">{ins.observation}</p>
                </div>

                {/* Structured Contract Metadata Grid (Prompt 9 Requirements) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                      Data Sources Used:
                    </span>
                    <ul className="list-disc list-inside text-slate-300 text-[11px] space-y-0.5">
                      {ins.dataUsed.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                      Empirical Evidence:
                    </span>
                    <p className="text-slate-200 text-[11px] font-mono leading-relaxed">{ins.evidence}</p>
                  </div>
                </div>

                {/* Mechanistic Explanation */}
                <div className="p-3.5 bg-slate-950/70 rounded-xl border border-slate-800/60 text-xs">
                  <span className="text-[10px] font-bold uppercase text-cyan-400 block mb-1">
                    Physiological & Mechanistic Explanation:
                  </span>
                  <p className="text-slate-300 text-[11px] leading-relaxed">{ins.explanation}</p>
                  <p className="text-[10px] text-slate-500 mt-1 italic">{ins.uncertainty}</p>
                </div>

                {/* Preventive Recommendation */}
                <div className="p-3.5 bg-emerald-950/20 rounded-xl border border-emerald-800/40 text-xs flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold uppercase text-emerald-400 block">
                      Preventive Lifestyle Recommendation:
                    </span>
                    <p className="text-slate-200 text-xs mt-0.5 font-medium">{ins.recommendation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Personalized Health Plan & Diet Plan (Prompt 22 & 23) */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <UtensilsCrossed className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Personalized Health & Diet Plan</h2>
            <p className="text-xs text-slate-400">
              Continuously calibrated to biomarker deltas, sleep architecture, and local air quality.
            </p>
          </div>
        </div>

        {/* Health Goals Progress */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Current Targeted Health Milestones
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {plan.healthGoals.map((g, i) => (
              <div key={i} className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">{g.target}</span>
                  <span className="font-mono text-emerald-400 font-bold">{g.progress}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${g.progress}%` }} />
                </div>
                <p className="text-[10px] text-slate-400">{g.action}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Nutritional Diet Schedule */}
        <div className="space-y-3 pt-3 border-t border-slate-800">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Daily Nutritional Schedule
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {plan.dietPlan.map((d, i) => (
              <div key={i} className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded bg-slate-800 text-emerald-300 font-mono">
                    {d.mealCategory}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">{d.nutritionalFocus}</span>
                </div>
                <h4 className="font-bold text-slate-100">{d.recommendation}</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">{d.rationale}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
