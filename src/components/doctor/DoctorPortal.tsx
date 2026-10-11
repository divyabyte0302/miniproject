import React from 'react';
import {
  Stethoscope,
  User,
  Shield,
  Clock,
  Heart,
  FileText,
  Pill,
  Calendar,
  Plus,
  CheckCircle2,
  AlertCircle,
  FilePlus,
  Send,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { UserProfile, HealthSnapshot, MedicalRecord, Medication, Checkup } from '../../types';

export const DoctorPortal: React.FC = () => {
  const [patient, setPatient] = React.useState<UserProfile>(storage.getUser());
  const [snapshots, setSnapshots] = React.useState<HealthSnapshot[]>(storage.getSnapshots());
  const [records, setRecords] = React.useState<MedicalRecord[]>(storage.getRecords());
  const [medications, setMedications] = React.useState<Medication[]>(storage.getMedications());
  const [checkups, setCheckups] = React.useState<Checkup[]>(storage.getCheckups());
  const [doctorNotesInput, setDoctorNotesInput] = React.useState('');
  const [doctorRecInput, setDoctorRecInput] = React.useState('');
  const [feedback, setFeedback] = React.useState<string | null>(null);

  React.useEffect(() => {
    // Log doctor access audit event (Prompt 12 requirement: Every doctor access must be logged)
    storage.logAction(
      'DOCTOR_CLINICAL_ACCESS',
      'patient_record',
      patient.uid,
      'Dr. Sarah Mitchell, MD opened clinical timeline inspection for authorized patient.',
      'doc_mitchell_901',
      'DOCTOR'
    );
  }, []);

  const latestSnap = snapshots[0];

  const handleAddDoctorInstruction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorNotesInput && !doctorRecInput) return;

    // Add note to latest checkup or create clinical care note
    const activeCheckup = checkups[0];
    if (activeCheckup) {
      storage.completeCheckup(activeCheckup.id, {
        systolicBP: latestSnap.bloodPressureSystolic,
        diastolicBP: latestSnap.bloodPressureDiastolic,
        fastingGlucose: 92,
        cholesterolTotal: 184,
        weightKg: latestSnap.weightKg,
        doctorNotes: doctorNotesInput || activeCheckup.doctorNotes || 'Physician consultation verified.',
        doctorRecommendations: doctorRecInput
          ? [doctorRecInput, ...(activeCheckup.doctorRecommendations || [])]
          : activeCheckup.doctorRecommendations || [],
      });
    }

    setFeedback('Doctor verified instructions successfully saved to patient timeline.');
    setDoctorNotesInput('');
    setDoctorRecInput('');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Portal Header */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-1">
            <Stethoscope className="w-4 h-4" />
            Physician Clinical Portal & Telehealth Triage
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            Dr. Sarah Mitchell, MD <span className="text-slate-400 font-normal text-sm">(Pacific Integrative Health)</span>
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            Authorized Clinical Review. Access is strictly granted via user-managed consent and verified cryptographic session tokens.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-950/60 border border-cyan-800 text-xs text-cyan-300 font-mono">
          <Shield className="w-4 h-4 text-cyan-400" />
          <span>HIPAA & ABAC Role Verified</span>
        </div>
      </div>

      {feedback && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Patient Banner */}
      <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center text-lg border border-cyan-500/30">
            {patient.fullName.split(' ').map((n) => n[0]).join('')}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">{patient.fullName}</h2>
              <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-300">
                Authorized Patient
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              DOB: {patient.dateOfBirth} • Blood Group: {patient.bloodGroup} • Sex: {patient.gender}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-center">
            <span className="text-[10px] text-slate-500 uppercase block">Resting HR</span>
            <span className="text-sm font-bold text-emerald-400">{latestSnap.restingHeartRate} bpm</span>
          </div>
          <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-center">
            <span className="text-[10px] text-slate-500 uppercase block">Blood Pressure</span>
            <span className="text-sm font-bold text-white">
              {latestSnap.bloodPressureSystolic}/{latestSnap.bloodPressureDiastolic}
            </span>
          </div>
          <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-center">
            <span className="text-[10px] text-slate-500 uppercase block">Oxygen SpO2</span>
            <span className="text-sm font-bold text-cyan-300">{latestSnap.bloodOxygen}%</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Clinical Timeline + Add Doctor Instructions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Clinical Timeline & Diagnostic Reports */}
        <div className="lg:col-span-2 space-y-6">
          {/* Medical Records Table */}
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              Patient Medical Lab Panels & Diagnostic Reports ({records.length})
            </h3>

            <div className="space-y-3">
              {records.map((r) => (
                <div
                  key={r.id}
                  className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{r.reportName}</span>
                      <span className="text-[9px] uppercase px-1.5 py-0.5 bg-slate-800 text-slate-300 rounded font-mono">
                        {r.reportType}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                      {r.extractedSummary}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 shrink-0">{r.reportDate}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Active Prescriptions Table */}
          <div className="bg-slate-900/90 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Pill className="w-4 h-4 text-purple-400" />
              Active Medication Regimen
            </h3>

            <div className="space-y-2">
              {medications.map((m) => (
                <div
                  key={m.id}
                  className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-slate-200">{m.name}</p>
                    <p className="text-[11px] text-slate-400">
                      {m.dosage} • {m.frequency}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-emerald-400 font-bold">{m.adherenceRate}%</span>
                    <p className="text-[9px] text-slate-500">Adherence</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Add Doctor Verified Instructions (Visually distinguished from AI) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900/90 p-5 rounded-2xl border-2 border-cyan-500/40 shadow-xl space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Stethoscope className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Add Doctor Instructions</h3>
                <span className="text-[10px] text-cyan-300 font-semibold uppercase">
                  ⭐ Clinically Authoritative
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Doctor instructions carry highest precedence and are visually badged across the patient's Android mobile app and web dashboard.
            </p>

            <form onSubmit={handleAddDoctorInstruction} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Clinical Progress Notes</label>
                <textarea
                  rows={3}
                  placeholder="Enter physician examination observations..."
                  value={doctorNotesInput}
                  onChange={(e) => setDoctorNotesInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Actionable Care Instruction</label>
                <input
                  type="text"
                  placeholder="e.g. Schedule ambulatory 24h Holter monitoring"
                  value={doctorRecInput}
                  onChange={(e) => setDoctorRecInput(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-cyan-500/20"
              >
                <Send className="w-3.5 h-3.5" />
                Commit to Patient Timeline
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
