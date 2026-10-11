import React from 'react';
import {
  Heart,
  Moon,
  Footprints,
  Wind,
  Calendar,
  Pill,
  FileCheck,
  Sparkles,
  AlertCircle,
  TrendingDown,
  TrendingUp,
  Activity,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { storage } from '../../services/storage';
import {
  UserProfile,
  HealthSnapshot,
  EnvironmentalMeasurement,
  Checkup,
  Medication,
  AIInsight,
  MedicalRecord,
} from '../../types';

interface HealthDashboardProps {
  onNavigateTab: (tab: any) => void;
  onOpenCheckupWizard: () => void;
}

export const HealthDashboard: React.FC<HealthDashboardProps> = ({
  onNavigateTab,
  onOpenCheckupWizard,
}) => {
  const [user, setUser] = React.useState<UserProfile>(storage.getUser());
  const [snapshot, setSnapshot] = React.useState<HealthSnapshot>(storage.getLatestSnapshot());
  const [snapshots, setSnapshots] = React.useState<HealthSnapshot[]>(storage.getSnapshots());
  const [environment, setEnvironment] = React.useState<EnvironmentalMeasurement>(storage.getEnvironment());
  const [checkups, setCheckups] = React.useState<Checkup[]>(storage.getCheckups());
  const [medications, setMedications] = React.useState<Medication[]>(storage.getMedications());
  const [insights, setInsights] = React.useState<AIInsight[]>(storage.getInsights());
  const [records, setRecords] = React.useState<MedicalRecord[]>(storage.getRecords());

  React.useEffect(() => {
    return storage.subscribe(() => {
      setUser(storage.getUser());
      setSnapshot(storage.getLatestSnapshot());
      setSnapshots(storage.getSnapshots());
      setEnvironment(storage.getEnvironment());
      setCheckups(storage.getCheckups());
      setMedications(storage.getMedications());
      setInsights(storage.getInsights());
      setRecords(storage.getRecords());
    });
  }, []);

  const upcomingCheckup = checkups.find((c) => c.status === 'UPCOMING');
  const latestRecord = records[0];
  const activeMeds = medications.filter((m) => m.isActive);

  return (
    <div className="space-y-6">
      {/* 1. Personal Greeting & Health Profile Completion Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800/80 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Continuous Health & Environmental Intelligence
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Good day, {user.fullName.split(' ')[0]}
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              Your personal profile is continuously harmonizing authorized wearable vitals, clinical reports, medication schedules, and local atmospheric exposure.
            </p>
          </div>

          {/* Profile Completion Indicator */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800/90 min-w-[240px]">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Profile Completion
              </span>
              <span className="text-emerald-400 font-bold font-mono">{user.profileCompletion}%</span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${user.profileCompletion}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-2 flex items-center justify-between">
              <span>Biometrics & Consents Active</span>
              <button
                onClick={() => onNavigateTab('consent')}
                className="text-emerald-400 hover:underline"
              >
                Review Opt-ins
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* 2. Key Daily Vitals Grid (Transparent Metrics) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Heart Rate */}
        <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Resting Heart Rate</span>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center">
              <Heart className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white font-mono">{snapshot.restingHeartRate}</span>
            <span className="text-xs text-slate-400 font-medium">bpm</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-[11px] text-emerald-400">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>-2 bpm vs 30d baseline (Optimal)</span>
          </div>
        </div>

        {/* Blood Pressure */}
        <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Blood Pressure</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white font-mono">
              {snapshot.bloodPressureSystolic}/{snapshot.bloodPressureDiastolic}
            </span>
            <span className="text-xs text-slate-400 font-medium">mmHg</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-[11px] text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Clinical Normal &lt;120/80</span>
          </div>
        </div>

        {/* Sleep Score */}
        <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Sleep Duration</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <Moon className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white font-mono">{snapshot.sleepHours}</span>
            <span className="text-xs text-slate-400 font-medium">hours</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-[11px] text-indigo-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Score: {snapshot.sleepQualityScore}/100 (Restorative)</span>
          </div>
        </div>

        {/* Physical Activity */}
        <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Daily Steps</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Footprints className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white font-mono">{snapshot.steps.toLocaleString()}</span>
            <span className="text-xs text-slate-400 font-medium">steps</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-[11px] text-amber-400">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{snapshot.activeMinutes} mins active aerobic</span>
          </div>
        </div>
      </div>

      {/* 3. Middle Section: Upcoming Monthly Check-up & Environmental Exposure */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Check-up Workflow Card (Prompt 8) */}
        <div className="lg:col-span-1 bg-gradient-to-b from-slate-900 to-slate-950 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Monthly Care Cycle
              </span>
              <Calendar className="w-4 h-4 text-emerald-400" />
            </div>
            <h2 className="text-base font-bold text-white">Upcoming Monthly Check-up</h2>
            <p className="text-xs text-slate-400 mt-1">
              Regular reviews ensure continuous alignment between daily sensor telemetry and clinical medical guidance.
            </p>

            <div className="mt-4 p-3 bg-slate-900 rounded-xl border border-slate-800/80">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                Scheduled for {upcomingCheckup?.checkupDate || 'October 18, 2026'}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {upcomingCheckup?.clinicOrDoctor || 'Dr. Sarah Mitchell, MD — Pacific Integrative Health Clinic'}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/60">
            <button
              onClick={onOpenCheckupWizard}
              className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/20"
            >
              Post Check-up Update Flow
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <p className="text-[10px] text-slate-500 text-center mt-2">
              Upload new lab report, update measurements & compare before/after
            </p>
          </div>
        </div>

        {/* Environmental Exposure Card (Prompt 15 / Prompt 5) */}
        <div className="lg:col-span-1 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Atmospheric Intelligence
              </span>
              <Wind className="w-4 h-4 text-cyan-400" />
            </div>
            <h2 className="text-base font-bold text-white">Environmental Exposure</h2>
            <p className="text-xs text-slate-400 mt-1">{environment.location}</p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-medium">Air Quality Index</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-xl font-bold text-emerald-400 font-mono">{environment.aqi}</span>
                  <span className="text-[11px] text-emerald-300 font-medium">({environment.aqiCategory})</span>
                </div>
              </div>

              <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-medium">PM2.5 Exposure</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-xl font-bold text-white font-mono">{environment.pm25}</span>
                  <span className="text-[10px] text-slate-400">ug/m³</span>
                </div>
              </div>

              <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-medium">UV Index</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-xl font-bold text-amber-400 font-mono">{environment.uvIndex}</span>
                  <span className="text-[10px] text-slate-400">Moderate</span>
                </div>
              </div>

              <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-medium">Tree Pollen</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-bold text-cyan-300">{environment.pollenLevel}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 space-y-2">
            <p className="text-[11px] text-slate-300 leading-relaxed bg-cyan-950/30 p-2.5 rounded-lg border border-cyan-800/30">
              💡 {environment.healthAdvisory}
            </p>
            <button
              onClick={() => onNavigateTab('safest_route')}
              className="w-full py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Safest Route via Satellites</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Medication Summary Card */}
        <div className="lg:col-span-1 bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Active Regimen ({activeMeds.length})
              </span>
              <Pill className="w-4 h-4 text-purple-400" />
            </div>
            <h2 className="text-base font-bold text-white">Medication Summary</h2>
            <p className="text-xs text-slate-400 mt-1">
              Synchronized compliance schedule and physician-authorized prescriptions.
            </p>

            <div className="mt-4 space-y-2">
              {activeMeds.slice(0, 3).map((m) => (
                <div
                  key={m.id}
                  className="p-2.5 bg-slate-950/70 rounded-xl border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-semibold text-slate-200">{m.name}</p>
                      {m.doctorVerified && (
                        <span className="px-1 py-0.2 text-[8px] font-bold uppercase rounded bg-cyan-500/20 text-cyan-300">
                          MD Verified
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400">
                      {m.dosage} • {m.frequency}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold font-mono text-emerald-400">
                      {m.adherenceRate}%
                    </span>
                    <p className="text-[9px] text-slate-500">Adherence</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between">
            <button
              onClick={() => onNavigateTab('medications')}
              className="text-xs text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1"
            >
              Manage Medications & Log Dose
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. AI-Assisted Insights & Observations (Prompt 9: Strict Explainability) */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">AI-Assisted Health Observations</h2>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                  Explainable Non-Diagnostic Intelligence
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Synthesized solely from user-authorized telemetry. Strictly preventive guidance, not a medical diagnosis.
              </p>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('ai_insights')}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 self-start sm:self-auto"
          >
            Explore All Insights & Plans
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.slice(0, 2).map((ins) => (
            <div
              key={ins.id}
              className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                    {ins.category} • {ins.timePeriod}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    Uncertainty: {ins.uncertainty.split(' ')[0]}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white mb-1.5">{ins.title}</h3>
                <p className="text-xs text-slate-300 mb-2 leading-relaxed">{ins.observation}</p>

                <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800/80 mb-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Evidence:</span>
                  <p className="text-xs text-slate-300 mt-0.5 font-mono">{ins.evidence}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/60 mt-2">
                <span className="text-[10px] font-bold uppercase text-emerald-400">
                  Preventive Recommendation:
                </span>
                <p className="text-xs text-slate-200 mt-0.5">{ins.recommendation}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Latest Clinical Medical Record Snippet */}
      {latestRecord && (
        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-white">{latestRecord.reportName}</p>
                <span className="text-[10px] text-slate-400 uppercase px-1.5 py-0.5 bg-slate-800 rounded font-mono">
                  {latestRecord.fileType.toUpperCase()}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Report Date: {latestRecord.reportDate} • Uploaded by {latestRecord.uploadedBy}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigateTab('records')}
              className="px-3 py-1.5 text-xs font-semibold text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1.5"
            >
              View Document Details
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
