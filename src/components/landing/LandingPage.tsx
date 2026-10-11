import React from 'react';
import {
  Activity,
  Heart,
  Wind,
  Watch,
  ShieldCheck,
  BrainCircuit,
  CalendarCheck,
  UtensilsCrossed,
  PhoneCall,
  ArrowRight,
  CheckCircle2,
  Lock,
  ChevronDown,
  Sparkles,
  Smartphone,
  Globe,
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onExploreFeatures: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onGetStarted,
  onExploreFeatures,
}) => {
  const [openFaq, setOpenFaq] = React.useState<number | null>(null);

  const faqs = [
    {
      q: 'Does LifeSphere AI provide medical diagnoses or replace my physician?',
      a: 'No. LifeSphere AI is an explainable preventive intelligence and longitudinal health tracking platform. It does not diagnose medical diseases, prescribe medication, or alter physician treatment plans. It provides transparent data observations to empower informed consultations with your licensed healthcare professionals.',
    },
    {
      q: 'How does the platform protect sensitive biometric and medical data?',
      a: 'All data is governed by Zero-Trust Attribute-Based Access Control (ABAC). Your files reside in encrypted private storage vaults. You retain sovereign granular control to toggle or revoke sensor telemetry, clinical records, or AI processing at any moment.',
    },
    {
      q: 'What wearable devices and health platforms are supported?',
      a: 'LifeSphere AI utilizes an open abstraction layer compatible with Google Health Connect (Wear OS, Google Pixel Watch), Garmin Health, Apple HealthKit, and Oura Ring Gen 3.',
    },
    {
      q: 'How does environmental intelligence impact my health profile?',
      a: 'We monitor localized particulate matter (PM2.5), Air Quality Index (AQI), UV index, and pollen levels to explain how external atmospheric fluctuations correlate with changes in resting heart rate, sleep quality, and respiratory comfort.',
    },
    {
      q: 'What happens during a potential critical emergency pattern?',
      a: 'If sustained critical patterns occur (e.g. rapid heart rate paired with oxygen desaturation), the platform presents a verified 3-step prompt disclosing all evidence and uncertainty caveats. LifeSphere AI never contacts emergency services without explicit user confirmation.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500/30">
      {/* 1. Hero Section */}
      <section className="relative pt-20 pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-emerald-500/10 via-cyan-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="text-center relative z-10 max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-emerald-400 shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Personal Health & Environmental Intelligence Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
            Your Health. Your Data.{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-teal-300 bg-clip-text text-transparent">
              Your Personalized Health Intelligence.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            LifeSphere AI brings together your authorized health, lifestyle, wearable, and environmental information into a continuously updated personal health profile.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onGetStarted}
              className="w-full sm:w-auto px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-2xl text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-emerald-500/20 hover:scale-105"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onExploreFeatures}
              className="w-full sm:w-auto px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 font-bold rounded-2xl text-sm flex items-center justify-center gap-2 transition-colors"
            >
              Explore Features
            </button>
          </div>

          <div className="pt-6 flex items-center justify-center gap-6 text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Continuous Profile Sync
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Explainable AI Insights
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Zero-Trust Privacy
            </span>
          </div>
        </div>
      </section>

      {/* 2. Problem vs Solution Grid */}
      <section className="py-20 bg-slate-900/50 border-y border-slate-800/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 bg-slate-950 rounded-3xl border border-rose-500/20 shadow-xl space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">The Problem</span>
            <h2 className="text-2xl font-extrabold text-white">Fragmented, Siloed Health Telemetry</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Today's personal health information is fragmented across disparate smartwatch apps, physical paper lab reports, unlinked medication bottles, and changing local environmental factors. Patterns linking poor air quality to elevated pulse or disrupted sleep remain hidden.
            </p>
          </div>

          <div className="p-8 bg-slate-950 rounded-3xl border border-emerald-500/30 shadow-xl space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">The Solution</span>
            <h2 className="text-2xl font-extrabold text-white">Continuous Unified Health Intelligence</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              LifeSphere AI integrates authorized biometric feeds, medical documents, and hyper-local atmospheric data into one unified, longitudinal timeline. It provides explainable, non-diagnostic guidance that adapts dynamically after every monthly check-up.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Core Pillars / How It Works */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Architecture</span>
          <h2 className="text-3xl font-extrabold text-white">How LifeSphere AI Operates</h2>
          <p className="text-sm text-slate-400">
            A continuous four-stage lifecycle designed for precision, transparency, and personal autonomy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 font-mono font-bold flex items-center justify-center text-sm">
              01
            </div>
            <h3 className="text-base font-bold text-white">Authorize & Ingest</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Connect your favorite smartwatch, upload clinical lab PDFs, and authorize localized environmental metrics.
            </p>
          </div>

          <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 font-mono font-bold flex items-center justify-center text-sm">
              02
            </div>
            <h3 className="text-base font-bold text-white">Normalize & Correlate</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Data is harmonized into standardized biometric records, correlating ambient air quality directly with heart rate and sleep.
            </p>
          </div>

          <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 font-mono font-bold flex items-center justify-center text-sm">
              03
            </div>
            <h3 className="text-base font-bold text-white">Explainable AI Insights</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Produces preventive lifestyle guidance, disclosing exact input data, evidence, and uncertainty bounds without diagnosing.
            </p>
          </div>

          <div className="p-6 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 font-mono font-bold flex items-center justify-center text-sm">
              04
            </div>
            <h3 className="text-base font-bold text-white">Monthly Check-up Flow</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Log clinical check-up notes, compare before/after deltas, and automatically calibrate your diet & exercise schedule.
            </p>
          </div>
        </div>
      </section>

      {/* 4. FAQ Section */}
      <section className="py-20 bg-slate-900/40 border-t border-slate-800/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-white">Frequently Asked Questions</h2>
            <p className="text-xs text-slate-400 mt-1">Clear answers regarding clinical boundaries, privacy, and architecture.</p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full p-4 text-left text-xs font-bold text-white flex items-center justify-between gap-4"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      openFaq === i ? 'rotate-180 text-emerald-400' : ''
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4 text-xs text-slate-300 leading-relaxed border-t border-slate-900 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Footer */}
      <footer className="py-12 border-t border-slate-800/80 px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-500 space-y-2">
        <p className="font-semibold text-slate-300">
          LifeSphere AI — Personal Health & Environmental Intelligence Platform
        </p>
        <p className="max-w-xl mx-auto text-[11px] text-slate-500">
          Disclaimer: LifeSphere AI is designed for preventive wellness optimization and longitudinal lifestyle continuity. It does not replace professional medical advice, clinical diagnosis, or certified physician consultations.
        </p>
        <p className="text-[10px] text-slate-600 pt-4">
          © 2026 LifeSphere AI. All Rights Reserved. Built with Flutter, Android Material 3 & Zero-Trust ABAC.
        </p>
      </footer>
    </div>
  );
};
