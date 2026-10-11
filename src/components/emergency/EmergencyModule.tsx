import React from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  PhoneCall,
  CheckCircle2,
  XCircle,
  HelpCircle,
  FileCheck,
  Clock,
  Sparkles,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { EmergencyAlert } from '../../types';

interface EmergencyModuleProps {
  onClose?: () => void;
}

export const EmergencyModule: React.FC<EmergencyModuleProps> = ({ onClose }) => {
  const [alerts, setAlerts] = React.useState<EmergencyAlert[]>(storage.getAlerts());
  const [activeAlert, setActiveAlert] = React.useState<EmergencyAlert | undefined>(storage.getActiveAlert());
  const [actionNotice, setActionNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    return storage.subscribe(() => {
      setAlerts(storage.getAlerts());
      setActiveAlert(storage.getActiveAlert());
    });
  }, []);

  const handleConfirmAction = (alertId: string) => {
    storage.confirmEmergencyAction(alertId);
    setActionNotice(
      'Emergency escalation confirmed. Primary designated emergency contact was notified with vital telemetry snapshot.'
    );
  };

  const handleMarkSafe = (alertId: string) => {
    storage.markAlertSafe(alertId, 'User verified they are safe. Sensor reading resolved or transient artifact.');
    setActionNotice('Alert cleared. You confirmed safety. Timestamp and observation recorded in audit trail.');
  };

  const handleCancel = (alertId: string) => {
    storage.cancelAlert(alertId);
    setActionNotice('Alert dismissed without escalation.');
  };

  const handleTriggerSimulatedAnomaly = () => {
    const alert = storage.triggerSimulatedEmergency();
    setActiveAlert(alert);
    setActionNotice(null);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-400 mb-1">
            <ShieldAlert className="w-4 h-4" />
            Rapid Triage & Safety Escalation Protocol
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">Emergency Support Module</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            Monitors real-time biometrics for potentially critical patterns. Never dispatches external services without explicit human confirmation.
          </p>
        </div>

        <button
          onClick={handleTriggerSimulatedAnomaly}
          className="px-4 py-2.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all"
        >
          <AlertTriangle className="w-4 h-4 text-rose-400 animate-pulse" />
          Simulate Anomaly Pattern
        </button>
      </div>

      {actionNotice && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* ACTIVE CRITICAL ALERT BANNER & MODAL (Prompt 10) */}
      {activeAlert && (
        <div className="p-6 bg-gradient-to-b from-rose-950/80 to-slate-950 rounded-2xl border-2 border-rose-500 shadow-2xl space-y-5 animate-in fade-in">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-500 text-slate-950 flex items-center justify-center font-bold animate-pulse">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <div>
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-rose-500 text-slate-950 tracking-wider">
                  ALERT DETECTED
                </span>
                <h2 className="text-lg sm:text-xl font-black text-white mt-1">
                  Potential Critical Physiological Pattern
                </h2>
                <p className="text-xs text-rose-200 mt-0.5">
                  Trigger: {activeAlert.trigger}
                </p>
              </div>
            </div>

            <span className="text-xs font-mono text-rose-300 bg-rose-950/60 px-2 py-1 rounded border border-rose-800">
              {new Date(activeAlert.createdAt).toLocaleTimeString()}
            </span>
          </div>

          {/* Why this alert appeared & measurements involved */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Measurements Involved & Evidence
              </span>
              <p className="text-slate-200 font-mono text-[11px] leading-relaxed">
                {activeAlert.evidence}
              </p>
            </div>

            <div className="p-4 bg-slate-900/90 rounded-xl border border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-1">
                Uncertainty & Sensor Caveats
              </span>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                {activeAlert.uncertainty}
              </p>
            </div>
          </div>

          {/* Mandated Safety Warning */}
          <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="font-semibold">
              IMPORTANT: This is an AI-assisted alert and may be incorrect or caused by sensor displacement. The system will NEVER dispatch emergency response without your explicit action.
            </span>
          </div>

          {/* 3 Mandated Action Buttons (Prompt 10) */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
            <button
              onClick={() => handleMarkSafe(activeAlert.alertId)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/20"
            >
              <CheckCircle2 className="w-4 h-4" />
              I'm Safe
            </button>

            <button
              onClick={() => handleCancel(activeAlert.alertId)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <XCircle className="w-4 h-4" />
              Cancel Alert
            </button>

            <button
              onClick={() => handleConfirmAction(activeAlert.alertId)}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-600/30 ring-2 ring-rose-400"
            >
              <PhoneCall className="w-4 h-4" />
              Confirm Emergency Action
            </button>
          </div>
        </div>
      )}

      {/* Historical Alert Audit Log */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          Emergency Alert Audit History
        </h2>

        <div className="space-y-3">
          {alerts.map((al) => (
            <div
              key={al.alertId}
              className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded ${
                      al.status === 'CONFIRMED'
                        ? 'bg-rose-500/20 text-rose-300'
                        : al.status === 'SAFE'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : al.status === 'ACTIVE'
                        ? 'bg-amber-500/20 text-amber-300 animate-pulse'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {al.status}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(al.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-slate-200 font-semibold">{al.trigger}</p>
                {al.actionResult && (
                  <p className="text-[11px] text-slate-400 mt-1">{al.actionResult}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
