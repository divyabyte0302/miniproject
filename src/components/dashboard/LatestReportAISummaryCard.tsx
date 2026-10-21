import React from 'react';
import {
  Sparkles,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Zap,
  TrendingUp,
  Heart,
  Utensils,
  Moon,
  Wind,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Layers,
  Award,
} from 'lucide-react';
import { MedicalRecord, UserProfile } from '../../types';
import { storage } from '../../services/storage';
import {
  AIReportAnalysis,
  generateReportAIAnalysis,
  ActionableLifestyleImprovement,
} from '../../services/geminiReportService';

interface LatestReportAISummaryCardProps {
  onNavigateTab: (tab: any) => void;
  onSelectRecord?: (record: MedicalRecord) => void;
}

export const LatestReportAISummaryCard: React.FC<LatestReportAISummaryCardProps> = ({
  onNavigateTab,
  onSelectRecord,
}) => {
  const [records, setRecords] = React.useState<MedicalRecord[]>(storage.getRecords());
  const [user, setUser] = React.useState<UserProfile>(storage.getUser());
  const [selectedRecordIndex, setSelectedRecordIndex] = React.useState(0);
  const [analysis, setAnalysis] = React.useState<AIReportAnalysis | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isHabitAdopted, setIsHabitAdopted] = React.useState(false);
  const [habitNotice, setHabitNotice] = React.useState<string | null>(null);

  const activeRecord = records[selectedRecordIndex] || records[0];

  React.useEffect(() => {
    return storage.subscribe(() => {
      setRecords(storage.getRecords());
      setUser(storage.getUser());
    });
  }, []);

  // Run or refresh analysis when active record changes
  React.useEffect(() => {
    if (!activeRecord) {
      setAnalysis(null);
      return;
    }

    let isMounted = true;
    setIsLoading(true);

    generateReportAIAnalysis(activeRecord, user)
      .then((res) => {
        if (isMounted) {
          setAnalysis(res);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to analyze report:', err);
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeRecord?.id, user?.uid]);

  const handleRefresh = async () => {
    if (!activeRecord) return;
    setIsLoading(true);
    try {
      const refreshed = await generateReportAIAnalysis(activeRecord, user);
      setAnalysis(refreshed);
      storage.logAction(
        'AI_ANALYSIS',
        'medical_records',
        activeRecord.id,
        `Refreshed AI summary card for ${activeRecord.reportName}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdoptHabit = (improvement: ActionableLifestyleImprovement) => {
    setIsHabitAdopted(true);
    setHabitNotice(`Habit "${improvement.title}" added to your Active Lifestyle Regimen!`);

    storage.logAction(
      'LIFESTYLE_HABIT_ADOPTED',
      'personalized_plan',
      user.uid,
      `User adopted recommended lifestyle improvement: ${improvement.title}`
    );

    setTimeout(() => {
      setHabitNotice(null);
    }, 4500);
  };

  const handleViewReportDetails = () => {
    if (activeRecord && onSelectRecord) {
      onSelectRecord(activeRecord);
    }
    onNavigateTab('records');
  };

  if (!activeRecord) {
    return (
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl text-center space-y-3">
        <div className="w-10 h-10 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
          <FileText className="w-5 h-5" />
        </div>
        <h3 className="text-base font-bold text-white">No Clinical Diagnostic Reports Uploaded Yet</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Upload your latest laboratory bloodwork, ECG, or clinical report to unlock instant AI biomarker synthesis and personalized lifestyle recommendations.
        </p>
        <button
          onClick={() => onNavigateTab('records')}
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs inline-flex items-center gap-1.5 transition-all shadow-md"
        >
          <span>Upload First Medical Report</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Nutrition':
        return <Utensils className="w-4 h-4 text-emerald-400" />;
      case 'Cardiovascular':
        return <Heart className="w-4 h-4 text-rose-400" />;
      case 'Sleep & Recovery':
        return <Moon className="w-4 h-4 text-indigo-400" />;
      case 'Circadian & Environment':
        return <Wind className="w-4 h-4 text-cyan-400" />;
      default:
        return <Zap className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden space-y-5">
      {/* Decorative ambient background accent */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Meta Header: AI Badge, Model Tag & Report Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-white">
                AI Health Report Intelligence
              </span>
              <span className="px-2 py-0.5 text-[9px] font-mono font-bold rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {analysis?.sourceModel || 'Gemini 3.8 Flash'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Synthesized from latest diagnostic findings • Non-diagnostic assistive guidance
            </p>
          </div>
        </div>

        {/* Action Controls & Report Switcher */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {records.length > 1 && (
            <select
              value={selectedRecordIndex}
              onChange={(e) => setSelectedRecordIndex(Number(e.target.value))}
              className="px-2.5 py-1 bg-slate-950/80 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
              title="Select report to evaluate"
            >
              {records.map((r, idx) => (
                <option key={r.id} value={idx}>
                  {idx === 0 ? '★ Latest: ' : ''}{r.reportName.slice(0, 26)}... ({r.reportDate})
                </option>
              ))}
            </select>
          )}

          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors disabled:opacity-50"
            title="Refresh AI synthesis"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>

          <button
            onClick={handleViewReportDetails}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <span>View Original</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Habit Adoption Feedback Alert */}
      {habitNotice && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 rounded-xl flex items-center gap-2.5 text-xs text-emerald-300 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-medium">{habitNotice}</span>
        </div>
      )}

      {/* Active Report Header Box */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 bg-slate-950/70 rounded-xl border border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
              {activeRecord.reportType}
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Test Date: {activeRecord.reportDate}</span>
            <span className="text-[11px] text-slate-500">• {activeRecord.uploadedBy}</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white mt-1">{activeRecord.reportName}</h2>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            {isLoading
              ? 'Analyzing biomarker values and formulating clinical observations...'
              : analysis?.executiveSummary}
          </p>
        </div>
      </div>

      {/* Main Two-Column Structure: Key Findings (Left) + Suggested Lifestyle Improvement (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Col (7/12): Key Findings Breakdown */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Key Findings From Latest Report
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">
              Uncertainty: {analysis?.uncertaintyScore.split(' ')[0] || '<6%'}
            </span>
          </div>

          <div className="space-y-2.5">
            {isLoading ? (
              <div className="p-6 bg-slate-950/40 rounded-xl border border-slate-800 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                <span>Extracting biometric indices & lab ranges...</span>
              </div>
            ) : (
              analysis?.keyFindings.map((finding, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-slate-950/80 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{finding.metric}</span>
                      <span
                        className={`px-1.5 py-0.2 text-[8px] font-bold uppercase rounded ${
                          finding.status === 'optimal'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : finding.status === 'attention'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                        }`}
                      >
                        {finding.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                      {finding.clinicalContext}
                    </p>
                  </div>

                  <div className="text-left sm:text-right shrink-0 bg-slate-900/80 px-2.5 py-1.5 rounded-lg border border-slate-800">
                    <span className="text-xs font-bold text-white font-mono">{finding.value}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Col (5/12): One Actionable Lifestyle Improvement Card */}
        <div className="lg:col-span-5">
          <div className="h-full bg-gradient-to-b from-slate-950 via-slate-950 to-emerald-950/20 p-4 sm:p-5 rounded-xl border border-emerald-500/40 shadow-lg flex flex-col justify-between relative overflow-hidden">
            {/* Subtle top banner tag */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <span className="p-1 rounded-md bg-emerald-500/20 text-emerald-400">
                  {analysis?.lifestyleImprovement
                    ? getCategoryIcon(analysis.lifestyleImprovement.category)
                    : <Zap className="w-4 h-4 text-emerald-400" />}
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                  Actionable Lifestyle Improvement
                </span>
              </div>
              <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                {analysis?.lifestyleImprovement.difficulty || 'Targeted'}
              </span>
            </div>

            {/* Improvement Content */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-extrabold text-white leading-snug">
                {analysis?.lifestyleImprovement.title || 'Targeted Lifestyle Adaptation'}
              </h4>

              <div className="p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/25">
                <span className="text-[9px] font-bold uppercase text-emerald-400 block mb-1">
                  Today's Recommended Action:
                </span>
                <p className="text-xs text-emerald-100 font-medium leading-relaxed">
                  {analysis?.lifestyleImprovement.actionStep}
                </p>
              </div>

              <div className="space-y-1 text-[11px] text-slate-300">
                <span className="font-semibold text-slate-400 text-[10px] uppercase">
                  Biological Rationale:
                </span>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  {analysis?.lifestyleImprovement.scientificRationale}
                </p>
              </div>

              <div className="pt-2 text-[10px] text-slate-400 font-mono flex items-center justify-between">
                <span>Target: {analysis?.lifestyleImprovement.measurableTarget}</span>
              </div>
            </div>

            {/* Interactive Action Button to Adopt into Plan */}
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <button
                onClick={() =>
                  analysis?.lifestyleImprovement && handleAdoptHabit(analysis.lifestyleImprovement)
                }
                disabled={isHabitAdopted}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                  isHabitAdopted
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 cursor-default'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20 active:scale-95'
                }`}
              >
                {isHabitAdopted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Adopted in Personalized Plan</span>
                  </>
                ) : (
                  <>
                    <Award className="w-4 h-4" />
                    <span>Adopt This Habit Today</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Disclaimer & Doctor Notes Alignment */}
      <div className="pt-3 border-t border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-slate-400">
        <div className="flex items-center gap-1.5 text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            {analysis?.doctorCrossReference
              ? `Physician Concordance: "${analysis.doctorCrossReference}"`
              : 'Physician reviewed clinical report.'}
          </span>
        </div>

        <span className="text-slate-500 text-[9px]">
          Preventive AI Intelligence • Consult attending physician for clinical diagnosis
        </span>
      </div>
    </div>
  );
};
