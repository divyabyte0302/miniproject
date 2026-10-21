import React from 'react';
import {
  Pill,
  Plus,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertCircle,
  Calendar,
  X,
  BellRing,
  Bell,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { Medication } from '../../types';
import { MedicationNotificationSchedule } from './MedicationNotificationSchedule';
import { formatTime24to12 } from '../../services/medicationNotificationService';

export const MedicationManager: React.FC = () => {
  const [medications, setMedications] = React.useState<Medication[]>(storage.getMedications());
  const [showAddModal, setShowAddModal] = React.useState(false);
  const [toastMsg, setToastMsg] = React.useState<string | null>(null);

  // Form
  const [name, setName] = React.useState('');
  const [dosage, setDosage] = React.useState('');
  const [frequency, setFrequency] = React.useState('Once daily with breakfast');
  const [category, setCategory] = React.useState<Medication['category']>('Cardiovascular');
  const [intakeTime, setIntakeTime] = React.useState('08:00');
  const [instructions, setInstructions] = React.useState('');
  const [prescribedBy, setPrescribedBy] = React.useState('Dr. Sarah Mitchell, MD');

  React.useEffect(() => {
    return storage.subscribe(() => {
      setMedications(storage.getMedications());
    });
  }, []);

  const handleLogDose = (id: string, name: string) => {
    storage.logDoseTaken(id);
    setToastMsg(`Logged dose for ${name}. Adherence updated.`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleActive = (id: string) => {
    storage.toggleMedicationActive(id);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !dosage) return;

    const user = storage.getUser();
    storage.addMedication({
      userId: user.uid,
      name,
      dosage,
      frequency,
      instructions: instructions || 'Follow prescribing physician guidelines.',
      startDate: new Date().toISOString().split('T')[0],
      prescribedBy,
      isActive: true,
      adherenceRate: 100,
      doctorVerified: true,
      category,
      dailyIntakeTimes: [intakeTime],
      remindersEnabled: true,
      schedules: [
        {
          id: `sch_new_${Date.now()}`,
          time: intakeTime,
          label: 'Scheduled Dose',
          enabled: true,
          offsetMinutes: 0,
        },
      ],
    });

    setShowAddModal(false);
    setName('');
    setDosage('');
    setInstructions('');
    setIntakeTime('08:00');
    setToastMsg(`Added ${name} with daily push reminder at ${formatTime24to12(intakeTime)}.`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-400 mb-1">
            <Pill className="w-4 h-4" />
            Active Medication & Prescription Compliance
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">Medication Management</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            Track daily dosages, maintain adherence logs, and distinguish doctor-verified prescriptions from self-reported supplements.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-purple-500 hover:bg-purple-400 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-purple-500/20"
        >
          <Plus className="w-4 h-4" />
          Add Prescription / Supplement
        </button>
      </div>

      {toastMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Medication Notification Schedule & Browser Push Reminders Feature */}
      <MedicationNotificationSchedule
        medications={medications}
        onLogDose={handleLogDose}
        className="shadow-2xl"
      />

      {/* Medication Cards Section Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Pill className="w-4 h-4 text-purple-400" />
            <span>Prescription & Supplement Vault</span>
          </h2>
          <p className="text-xs text-slate-400">
            {medications.filter((m) => m.isActive).length} active prescriptions currently monitored
          </p>
        </div>
      </div>

      {/* Medication Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {medications.map((med) => (
          <div
            key={med.id}
            className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
              med.isActive
                ? 'bg-slate-900/90 border-slate-800 shadow-lg'
                : 'bg-slate-950/40 border-slate-800/40 opacity-60'
            }`}
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded bg-slate-800 text-purple-300 font-mono">
                  {med.category}
                </span>

                {med.doctorVerified ? (
                  <span className="flex items-center gap-1 text-[9px] font-bold uppercase text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                    <ShieldCheck className="w-3 h-3" />
                    Doctor Verified
                  </span>
                ) : (
                  <span className="text-[9px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                    Self-Reported
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-white leading-tight">{med.name}</h3>
              <p className="text-xs text-purple-300 font-mono mt-0.5">{med.dosage}</p>
              <p className="text-xs text-slate-300 mt-2 font-medium flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {med.frequency}
              </p>

              {/* Configured Daily Push Intake Times */}
              {med.dailyIntakeTimes && med.dailyIntakeTimes.length > 0 && (
                <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Bell className="w-3 h-3 text-purple-400" />
                    Push Times:
                  </span>
                  {med.dailyIntakeTimes.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/30 text-[10px] font-mono text-purple-300"
                    >
                      {formatTime24to12(t)}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 p-2.5 bg-slate-950/70 rounded-xl border border-slate-800 text-[11px] text-slate-400">
                {med.instructions}
              </div>

              <p className="text-[10px] text-slate-500 mt-2">
                Prescribed By: <span className="text-slate-300 font-medium">{med.prescribedBy}</span>
              </p>
            </div>

            {/* Bottom Actions & Adherence */}
            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-sm font-bold font-mono text-emerald-400">{med.adherenceRate}%</span>
                <span className="text-[10px] text-slate-400 block">Adherence</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleLogDose(med.id, med.name)}
                  className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold rounded-xl transition-colors flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Log Dose
                </button>
                <button
                  onClick={() => handleToggleActive(med.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                  title={med.isActive ? 'Mark Inactive' : 'Reactivate'}
                >
                  <span className="text-[10px]">{med.isActive ? 'Active' : 'Paused'}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Medication Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Pill className="w-4 h-4 text-purple-400" />
                Add Medication or Supplement
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Medication Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CoQ10 Ubiquinol"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Dosage</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 100 mg"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="Cardiovascular">Cardiovascular</option>
                    <option value="Supplement">Supplement</option>
                    <option value="Metabolic">Metabolic</option>
                    <option value="Respiratory">Respiratory</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Frequency</label>
                  <input
                    type="text"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Daily Intake Time</label>
                  <input
                    type="time"
                    required
                    value={intakeTime}
                    onChange={(e) => setIntakeTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Prescribed / Recommended By</label>
                <input
                  type="text"
                  value={prescribedBy}
                  onChange={(e) => setPrescribedBy(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-500 hover:bg-purple-400 text-white font-bold rounded-xl"
                >
                  Save to Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
