import React from 'react';
import {
  Bell,
  BellRing,
  BellOff,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Volume2,
  VolumeX,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Sliders,
  Send,
  Pill,
  X,
  Calendar,
  Check,
  ChevronRight,
} from 'lucide-react';
import { Medication, MedicationDoseSchedule } from '../../types';
import {
  getNotificationPermissionStatus,
  requestPushPermission,
  sendBrowserMedicationPush,
  playMedicationReminderChime,
  getTodaysDoseSchedule,
  checkAndDispatchDueDoseReminders,
  formatTime24to12,
  DoseScheduleItem,
  NotificationPermissionState,
} from '../../services/medicationNotificationService';
import { storage } from '../../services/storage';

interface MedicationNotificationScheduleProps {
  medications: Medication[];
  onLogDose?: (medId: string, name: string) => void;
  className?: string;
}

export const MedicationNotificationSchedule: React.FC<MedicationNotificationScheduleProps> = ({
  medications,
  onLogDose,
  className = '',
}) => {
  const [permissionState, setPermissionState] = React.useState<NotificationPermissionState>(
    getNotificationPermissionStatus()
  );
  const [soundEnabled, setSoundEnabled] = React.useState(true);
  const [activeAlertMsg, setActiveAlertMsg] = React.useState<string | null>(null);
  const [selectedMedForEdit, setSelectedMedForEdit] = React.useState<Medication | null>(null);

  // Intake times editor state
  const [tempIntakeTimes, setTempIntakeTimes] = React.useState<string[]>([]);
  const [tempOffsetMinutes, setTempOffsetMinutes] = React.useState<number>(0);
  const [newTimeInput, setNewTimeInput] = React.useState('08:00');
  const [newTimeLabel, setNewTimeLabel] = React.useState('Morning Dose');

  // Compute today's schedule items
  const scheduleItems = React.useMemo(() => {
    return getTodaysDoseSchedule(medications);
  }, [medications]);

  // Periodic scheduler timer: checks every 15 seconds for due dose reminders
  React.useEffect(() => {
    const timer = setInterval(() => {
      const due = checkAndDispatchDueDoseReminders(medications, soundEnabled, (item) => {
        setActiveAlertMsg(`⏰ Push Reminder Fired: Time to take ${item.medicationName} (${item.dosage})!`);
        setTimeout(() => setActiveAlertMsg(null), 8000);
      });

      if (due.length > 0) {
        // Force refresh
        setPermissionState(getNotificationPermissionStatus());
      }
    }, 15000);

    return () => clearInterval(timer);
  }, [medications, soundEnabled]);

  // Handle request permission
  const handleRequestPermission = async () => {
    const state = await requestPushPermission();
    setPermissionState(state);
    if (state === 'granted') {
      sendBrowserMedicationPush(
        'LifeSphere Health Vault',
        'System Verification',
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        'Browser push reminders are now active for your medication schedules.',
        true
      );
      setActiveAlertMsg('✓ Browser push notifications enabled and verified successfully!');
      setTimeout(() => setActiveAlertMsg(null), 4000);
    }
  };

  // Test notification trigger
  const handleTestPushNotification = () => {
    const target = scheduleItems[0] || {
      medicationName: 'Vitamin D3',
      dosage: '2000 IU',
      scheduledTime: '08:00',
      instructions: 'Take with food containing healthy fats for optimal absorption.',
    };

    const sent = sendBrowserMedicationPush(
      target.medicationName,
      target.dosage,
      target.scheduledTime,
      target.instructions,
      soundEnabled
    );

    if (sent) {
      setActiveAlertMsg(`Dispatched test browser push reminder for ${target.medicationName}.`);
    } else {
      setActiveAlertMsg(
        permissionState === 'denied'
          ? 'Browser notifications are blocked in your browser settings. In-app reminder fired instead.'
          : 'Please click "Enable Push Reminders" to grant notification permission.'
      );
    }
    setTimeout(() => setActiveAlertMsg(null), 5000);
  };

  // Open editor for a medication
  const handleOpenEditor = (med: Medication) => {
    setSelectedMedForEdit(med);
    const existingTimes =
      med.dailyIntakeTimes && med.dailyIntakeTimes.length > 0
        ? med.dailyIntakeTimes
        : med.schedules?.map((s) => s.time) || ['08:00'];
    setTempIntakeTimes([...existingTimes]);
    setTempOffsetMinutes(med.schedules?.[0]?.offsetMinutes || 0);
  };

  // Add intake time in modal
  const handleAddIntakeTime = () => {
    if (!newTimeInput) return;
    if (!tempIntakeTimes.includes(newTimeInput)) {
      setTempIntakeTimes([...tempIntakeTimes, newTimeInput].sort());
    }
  };

  // Remove intake time in modal
  const handleRemoveIntakeTime = (timeToRemove: string) => {
    setTempIntakeTimes(tempIntakeTimes.filter((t) => t !== timeToRemove));
  };

  // Save updated schedule
  const handleSaveSchedule = () => {
    if (!selectedMedForEdit) return;

    const newSchedules: MedicationDoseSchedule[] = tempIntakeTimes.map((time, idx) => ({
      id: `sch_${selectedMedForEdit.id}_${idx}_${Date.now()}`,
      time,
      label:
        idx === 0
          ? 'Morning Dose'
          : idx === 1
          ? 'Afternoon Dose'
          : `Evening Dose`,
      enabled: true,
      offsetMinutes: tempOffsetMinutes,
    }));

    storage.updateMedicationSchedule(
      selectedMedForEdit.id,
      tempIntakeTimes,
      true,
      newSchedules
    );

    setSelectedMedForEdit(null);
    setActiveAlertMsg(
      `Updated intake schedule for ${selectedMedForEdit.name}: ${tempIntakeTimes.map(formatTime24to12).join(', ')}`
    );
    setTimeout(() => setActiveAlertMsg(null), 4000);
  };

  // Handle Mark as Taken from Schedule
  const handleMarkDoseTaken = (medId: string, scheduleId: string, medName: string) => {
    storage.logDoseTaken(medId, scheduleId);
    if (onLogDose) {
      onLogDose(medId, medName);
    }
    setActiveAlertMsg(`✓ Marked ${medName} dose as taken for today. Adherence score updated.`);
    setTimeout(() => setActiveAlertMsg(null), 4000);
  };

  // Handle Snooze 15 minutes
  const handleSnoozeDose = (medId: string, scheduleId: string, medName: string) => {
    const snoozeTarget = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const med = medications.find((m) => m.id === medId);
    if (!med) return;

    const updatedSchedules = med.schedules?.map((s) =>
      s.id === scheduleId ? { ...s, snoozedUntil: snoozeTarget } : s
    );

    storage.updateMedication(medId, { schedules: updatedSchedules });
    setActiveAlertMsg(`Snoozed ${medName} reminder for 15 minutes.`);
    setTimeout(() => setActiveAlertMsg(null), 4000);
  };

  return (
    <div
      className={`bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 rounded-2xl border border-slate-800 shadow-xl overflow-hidden ${className}`}
    >
      {/* 1. Header Banner with Push Permission Status */}
      <div className="p-5 border-b border-slate-800/80 bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400 mb-1">
            <BellRing className="w-4 h-4 text-purple-400 animate-pulse" />
            <span>Intake Schedule & Push Reminder Engine</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Daily Medication Reminders</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-medium">
              {scheduleItems.length} Scheduled Today
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Configure exact daily intake times (e.g. breakfast, dinner, bedtime) and receive browser push notifications with audio alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Permission Button / Status Badge */}
          {permissionState === 'granted' ? (
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <Bell className="w-3.5 h-3.5 text-emerald-400" />
              <span>Push Active</span>
            </div>
          ) : permissionState === 'denied' ? (
            <div className="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5">
              <BellOff className="w-3.5 h-3.5 text-rose-400" />
              <span>Push Blocked in Browser</span>
            </div>
          ) : (
            <button
              onClick={handleRequestPermission}
              className="px-3.5 py-2 bg-purple-500 hover:bg-purple-400 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-purple-500/25"
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>Enable Push Reminders</span>
            </button>
          )}

          {/* Test Push Button */}
          <button
            onClick={handleTestPushNotification}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Send test push notification to verify browser permissions"
          >
            <Send className="w-3 h-3 text-cyan-400" />
            <span>Test Push</span>
          </button>

          {/* Audio Chime Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border transition-colors ${
              soundEnabled
                ? 'bg-purple-500/15 text-purple-300 border-purple-500/40'
                : 'bg-slate-800 text-slate-500 border-slate-700'
            }`}
            title={soundEnabled ? 'Chime sound enabled' : 'Chime muted'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-purple-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-500" />
            )}
          </button>
        </div>
      </div>

      {/* Active Toast / Feedback Notification Banner */}
      {activeAlertMsg && (
        <div className="p-3 bg-purple-950/60 border-b border-purple-800/40 text-xs text-purple-200 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
            <span>{activeAlertMsg}</span>
          </div>
          <button
            onClick={() => setActiveAlertMsg(null)}
            className="text-purple-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. Today's Chronological Dose Timeline */}
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-bold text-white">Today's Intake Schedule</h3>
          </div>
          <span className="text-xs text-slate-400">
            {scheduleItems.filter((i) => i.isTakenToday).length} of {scheduleItems.length} doses logged
          </span>
        </div>

        {scheduleItems.length === 0 ? (
          <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-800 text-slate-400 text-xs">
            <Clock className="w-6 h-6 mx-auto mb-2 text-slate-500" />
            <p>No intake times configured yet. Click "Configure Intake Times" below to set up reminders.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {scheduleItems.map((item) => {
              const isDueNow = item.status === 'DUE_NOW';
              const isPastDue = item.status === 'PAST_DUE';
              const isTaken = item.status === 'TAKEN';

              return (
                <div
                  key={item.scheduleId}
                  className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                    isTaken
                      ? 'bg-slate-950/50 border-slate-800/60 opacity-75'
                      : isDueNow
                      ? 'bg-purple-950/30 border-purple-500/60 shadow-lg shadow-purple-900/20 ring-1 ring-purple-500/40'
                      : isPastDue
                      ? 'bg-rose-950/20 border-rose-800/40'
                      : 'bg-slate-950/80 border-slate-800/80'
                  }`}
                >
                  <div>
                    {/* Top Status & Time Tag */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-black font-mono text-purple-300 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-purple-400" />
                        {item.formattedTime}
                      </span>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider border ${
                          isTaken
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : isDueNow
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                            : isPastDue
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {isTaken ? 'Completed' : isDueNow ? 'Due Now' : isPastDue ? 'Past Due' : 'Upcoming'}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white leading-tight">
                      {item.medicationName}
                    </h4>
                    <p className="text-xs text-purple-400 font-mono mt-0.5">{item.dosage}</p>
                    <p className="text-[11px] text-slate-400 mt-1">{item.label}</p>

                    {item.instructions && (
                      <p className="text-[10px] text-slate-500 mt-1 italic line-clamp-1">
                        {item.instructions}
                      </p>
                    )}
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-400">{item.timeRemainingText}</span>

                    <div className="flex items-center gap-1.5">
                      {!isTaken ? (
                        <>
                          {/* Snooze button */}
                          <button
                            onClick={() =>
                              handleSnoozeDose(item.medicationId, item.scheduleId, item.medicationName)
                            }
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 text-[10px] transition-colors"
                            title="Snooze reminder for 15 minutes"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>

                          {/* Mark Taken Button */}
                          <button
                            onClick={() =>
                              handleMarkDoseTaken(item.medicationId, item.scheduleId, item.medicationName)
                            }
                            className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-[10px] flex items-center gap-1 transition-all shadow-sm shadow-emerald-500/20"
                          >
                            <Check className="w-3 h-3" />
                            <span>Take Dose</span>
                          </button>
                        </>
                      ) : (
                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Logged
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Medication Intake Time Configurator List */}
      <div className="p-5 border-t border-slate-800/80 bg-slate-950/40 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Daily Intake Times by Medication</h3>
          </div>
          <span className="text-xs text-slate-500">Click to customize intake times & alerts</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {medications.map((med) => {
            const times =
              med.dailyIntakeTimes && med.dailyIntakeTimes.length > 0
                ? med.dailyIntakeTimes
                : med.schedules?.map((s) => s.time) || ['08:00'];

            return (
              <div
                key={med.id}
                className="p-3.5 bg-slate-900/80 rounded-xl border border-slate-800 flex items-center justify-between gap-3 hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-200">{med.name}</span>
                    <span className="text-[10px] text-purple-300 font-mono">({med.dosage})</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    {times.map((t, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-700 text-[10px] font-mono text-cyan-300"
                      >
                        {formatTime24to12(t)}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleOpenEditor(med)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1 transition-colors shrink-0"
                >
                  <span>Edit</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Modal: Configure Intake Times for Medication */}
      {selectedMedForEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Pill className="w-4 h-4 text-purple-400" />
                  <span>Configure Schedule: {selectedMedForEdit.name}</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {selectedMedForEdit.dosage} • {selectedMedForEdit.frequency}
                </p>
              </div>
              <button
                onClick={() => setSelectedMedForEdit(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Configured Daily Intake Times */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 block">
                Daily Intake Times ({tempIntakeTimes.length})
              </label>
              <div className="flex flex-wrap gap-2">
                {tempIntakeTimes.map((time) => (
                  <div
                    key={time}
                    className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2 text-xs font-mono text-cyan-300"
                  >
                    <span>{formatTime24to12(time)}</span>
                    <button
                      onClick={() => handleRemoveIntakeTime(time)}
                      className="text-slate-500 hover:text-rose-400 transition-colors"
                      title="Remove time"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Add New Time Input */}
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 space-y-2">
              <label className="text-[11px] font-semibold text-slate-300 block">
                Add Daily Intake Time
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={newTimeInput}
                  onChange={(e) => setNewTimeInput(e.target.value)}
                  className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={handleAddIntakeTime}
                  className="px-3 py-1.5 bg-purple-500 hover:bg-purple-400 text-white font-bold rounded-xl text-xs flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Time</span>
                </button>
              </div>
            </div>

            {/* Advance Reminder Offset */}
            <div className="space-y-1.5 text-xs">
              <label className="text-slate-300 font-semibold block">Push Reminder Timing</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { offset: 0, label: 'At exact time' },
                  { offset: 5, label: '5 min before' },
                  { offset: 15, label: '15 min before' },
                ].map((opt) => (
                  <button
                    key={opt.offset}
                    type="button"
                    onClick={() => setTempOffsetMinutes(opt.offset)}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-medium border transition-all ${
                      tempOffsetMinutes === opt.offset
                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/50 font-bold'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setSelectedMedForEdit(null)}
                className="px-4 py-2 text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveSchedule}
                className="px-5 py-2 bg-purple-500 hover:bg-purple-400 text-white font-bold rounded-xl shadow-md shadow-purple-500/20 transition-all"
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
