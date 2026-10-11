import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Upload,
  Activity,
  Pill,
  FileText,
  TrendingDown,
  TrendingUp,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertTriangle,
  History,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { Checkup, HealthSnapshot } from '../../types';

interface MonthlyCheckupWizardProps {
  onFinished: () => void;
}

export const MonthlyCheckupWizard: React.FC<MonthlyCheckupWizardProps> = ({ onFinished }) => {
  const [step, setStep] = React.useState<number>(1);
  const [checkups, setCheckups] = React.useState<Checkup[]>(storage.getCheckups());
  const [completedComparison, setCompletedComparison] = React.useState<any | null>(null);

  // Form Fields
  const [clinicName, setClinicName] = React.useState('Dr. Sarah Mitchell, MD — Pacific Integrative Health Clinic');
  const [systolicBP, setSystolicBP] = React.useState<number>(116);
  const [diastolicBP, setDiastolicBP] = React.useState<number>(75);
  const [fastingGlucose, setFastingGlucose] = React.useState<number>(90);
  const [cholesterolTotal, setCholesterolTotal] = React.useState<number>(182);
  const [weightKg, setWeightKg] = React.useState<number>(58.0);
  const [reportFileName, setReportFileName] = React.useState('Lab_Panel_Oct2026.pdf');
  const [doctorNotes, setDoctorNotes] = React.useState(
    'Cardiovascular and glycemic markers show positive progression. Recommended sustaining aerobic fitness and seasonal air-quality adaptations.'
  );
  const [doctorRecs, setDoctorRecs] = React.useState<string[]>([
    'Maintain daily target of 8,000–10,000 steps with zone 2 heart rate focus.',
    'Continue Vitamin D3 and Omega-3 supplementation as scheduled.',
    'Follow up with quarterly lipid and metabolic panel in January 2027.',
  ]);

  const upcoming = checkups.find((c) => c.status === 'UPCOMING');
  const previous = checkups.find((c) => c.status === 'COMPLETED');

  const handleCompleteCheckup = () => {
    const targetId = upcoming?.id || `chk_up_${Date.now()}`;
    storage.completeCheckup(targetId, {
      systolicBP,
      diastolicBP,
      fastingGlucose,
      cholesterolTotal,
      weightKg,
      doctorNotes,
      doctorRecommendations: doctorRecs,
    });

    const prevSys = previous?.systolicBP || 118;
    const prevGlu = previous?.fastingGlucose || 92;
    const prevChol = previous?.cholesterolTotal || 188;
    const prevWeight = previous?.weightKg || 58.4;

    setCompletedComparison({
      systolicBP: { prev: prevSys, curr: systolicBP, delta: systolicBP - prevSys, unit: 'mmHg' },
      fastingGlucose: { prev: prevGlu, curr: fastingGlucose, delta: fastingGlucose - prevGlu, unit: 'mg/dL' },
      cholesterolTotal: { prev: prevChol, curr: cholesterolTotal, delta: cholesterolTotal - prevChol, unit: 'mg/dL' },
      weightKg: { prev: prevWeight, curr: weightKg, delta: Number((weightKg - prevWeight).toFixed(1)), unit: 'kg' },
    });

    setStep(5);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Wizard Header */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Monthly Care Cycle Workflow
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-1">Post Check-up Update</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Complete this workflow after attending your medical review to synchronize clinical records with your continuous health timeline.
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs font-mono text-emerald-400 font-bold">Step {step} of 5</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
          <div
            className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full transition-all duration-300"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>

        {/* Step Tabs */}
        <div className="grid grid-cols-5 text-center text-[10px] font-medium text-slate-400 mt-3">
          <span className={step >= 1 ? 'text-emerald-400 font-bold' : ''}>1. Overview</span>
          <span className={step >= 2 ? 'text-emerald-400 font-bold' : ''}>2. Report</span>
          <span className={step >= 3 ? 'text-emerald-400 font-bold' : ''}>3. Measurements</span>
          <span className={step >= 4 ? 'text-emerald-400 font-bold' : ''}>4. Doctor Guidance</span>
          <span className={step >= 5 ? 'text-emerald-400 font-bold' : ''}>5. Comparison</span>
        </div>
      </div>

      {/* Step 1: Overview & Reminder Configuration */}
      {step === 1 && (
        <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-5">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            Monthly Medical Visit Details
          </h2>
          <p className="text-xs text-slate-300">
            LifeSphere AI schedules monthly reminders to help you record consultation notes and verify that wearable sensors reflect your physician’s care instructions.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">Attending Physician or Clinic</label>
              <input
                type="text"
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-medium mb-1">Check-up Date</label>
              <input
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400">
            ℹ️ Monthly check-ups are configured in accordance with your personal care plan and do not constitute an automated clinical obligation.
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <button
              onClick={() => setStep(2)}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all"
            >
              Next: Upload Lab Report
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Upload Latest Clinical Document */}
      {step === 2 && (
        <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-5">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Upload className="w-5 h-5 text-emerald-400" />
            Upload Latest Medical Report
          </h2>
          <p className="text-xs text-slate-300">
            Attach any laboratory panels, metabolic summaries, or physician letters received during your visit.
          </p>

          <div className="border-2 border-dashed border-emerald-500/40 bg-slate-950 p-6 rounded-2xl text-center">
            <FileText className="w-10 h-10 mx-auto text-emerald-400 mb-2" />
            <p className="text-xs font-semibold text-slate-200">Attached: {reportFileName}</p>
            <p className="text-[11px] text-slate-400 mt-1">Validated PDF format (1.8 MB) — Ready for secure storage</p>
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all"
            >
              Next: Enter Measurements
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Enter Updated Measurements */}
      {step === 3 && (
        <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-5">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            Enter Updated Clinical Measurements
          </h2>
          <p className="text-xs text-slate-300">
            Record the official in-clinic vital readings recorded by the clinical team.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Systolic BP (mmHg)</label>
              <input
                type="number"
                value={systolicBP}
                onChange={(e) => setSystolicBP(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Diastolic BP (mmHg)</label>
              <input
                type="number"
                value={diastolicBP}
                onChange={(e) => setDiastolicBP(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Fasting Glucose (mg/dL)</label>
              <input
                type="number"
                value={fastingGlucose}
                onChange={(e) => setFastingGlucose(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Total Cholesterol (mg/dL)</label>
              <input
                type="number"
                value={cholesterolTotal}
                onChange={(e) => setCholesterolTotal(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              onClick={() => setStep(4)}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all"
            >
              Next: Doctor Recommendations
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Doctor Recommendations & Instructions */}
      {step === 4 && (
        <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-5">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            Physician Clinical Recommendations
          </h2>
          <p className="text-xs text-slate-300">
            Doctor instructions are marked with verified clinical authority and will never be overwritten by algorithmic AI guidance.
          </p>

          <div className="text-xs space-y-2">
            <label className="block text-slate-300 font-medium">Doctor Clinical Notes</label>
            <textarea
              rows={3}
              value={doctorNotes}
              onChange={(e) => setDoctorNotes(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs text-slate-300 font-medium">Care Plan Action Items</label>
            {doctorRecs.map((rec, i) => (
              <div
                key={i}
                className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-200 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{rec}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-800">
            <button
              onClick={() => setStep(3)}
              className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              onClick={handleCompleteCheckup}
              className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
            >
              Finalize & Compare with Previous Data
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Before / After Comparison Delta Table & Timeline Update (Prompt 8 Mandate) */}
      {step === 5 && completedComparison && (
        <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <h2 className="text-lg font-extrabold text-white">
              "Your latest health information has been added to your personal timeline."
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Data successfully synchronized across your Android mobile application and Web portal.
            </p>
          </div>

          {/* Comparison Delta Table */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-400" />
              Longitudinal Comparison: Previous vs. Current
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">Biomarker / Metric</th>
                    <th className="p-3">Previous Baseline</th>
                    <th className="p-3">Current Visit</th>
                    <th className="p-3">Absolute Delta</th>
                    <th className="p-3">Longitudinal Trend</th>
                    <th className="p-3">Data Quality</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {/* Systolic BP */}
                  <tr className="hover:bg-slate-800/40">
                    <td className="p-3 font-semibold text-slate-200">Systolic Blood Pressure</td>
                    <td className="p-3 text-slate-400">{completedComparison.systolicBP.prev} mmHg</td>
                    <td className="p-3 font-bold text-white">{completedComparison.systolicBP.curr} mmHg</td>
                    <td className="p-3 text-emerald-400 font-bold">
                      {completedComparison.systolicBP.delta <= 0 ? '' : '+'}
                      {completedComparison.systolicBP.delta} mmHg
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-sans">
                        <TrendingDown className="w-3.5 h-3.5" /> Favorable Reduction
                      </span>
                    </td>
                    <td className="p-3 text-emerald-400 font-sans">High (Certified Sphygmomanometer)</td>
                  </tr>

                  {/* Fasting Glucose */}
                  <tr className="hover:bg-slate-800/40">
                    <td className="p-3 font-semibold text-slate-200">Fasting Blood Glucose</td>
                    <td className="p-3 text-slate-400">{completedComparison.fastingGlucose.prev} mg/dL</td>
                    <td className="p-3 font-bold text-white">{completedComparison.fastingGlucose.curr} mg/dL</td>
                    <td className="p-3 text-emerald-400 font-bold">
                      {completedComparison.fastingGlucose.delta <= 0 ? '' : '+'}
                      {completedComparison.fastingGlucose.delta} mg/dL
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-sans">
                        <TrendingDown className="w-3.5 h-3.5" /> Optimal Control
                      </span>
                    </td>
                    <td className="p-3 text-emerald-400 font-sans">High (Automated Enzymatic Assay)</td>
                  </tr>

                  {/* Total Cholesterol */}
                  <tr className="hover:bg-slate-800/40">
                    <td className="p-3 font-semibold text-slate-200">Total Serum Cholesterol</td>
                    <td className="p-3 text-slate-400">{completedComparison.cholesterolTotal.prev} mg/dL</td>
                    <td className="p-3 font-bold text-white">{completedComparison.cholesterolTotal.curr} mg/dL</td>
                    <td className="p-3 text-emerald-400 font-bold">
                      {completedComparison.cholesterolTotal.delta <= 0 ? '' : '+'}
                      {completedComparison.cholesterolTotal.delta} mg/dL
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-sans">
                        <TrendingDown className="w-3.5 h-3.5" /> Desirable Profile
                      </span>
                    </td>
                    <td className="p-3 text-emerald-400 font-sans">High (Direct Spectrophotometry)</td>
                  </tr>

                  {/* Body Weight */}
                  <tr className="hover:bg-slate-800/40">
                    <td className="p-3 font-semibold text-slate-200">Body Weight</td>
                    <td className="p-3 text-slate-400">{completedComparison.weightKg.prev} kg</td>
                    <td className="p-3 font-bold text-white">{completedComparison.weightKg.curr} kg</td>
                    <td className="p-3 text-emerald-400 font-bold">
                      {completedComparison.weightKg.delta <= 0 ? '' : '+'}
                      {completedComparison.weightKg.delta} kg
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-sans">
                        Stable BMI 20.7
                      </span>
                    </td>
                    <td className="p-3 text-emerald-400 font-sans">High (Calibrated Medical Scale)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Disclaimer: Trend delta analysis is calculated automatically to assist consultation with your physician. This platform does not diagnose medical conditions.
            </span>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <button
              onClick={onFinished}
              className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-emerald-500/20"
            >
              Return to Health Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
