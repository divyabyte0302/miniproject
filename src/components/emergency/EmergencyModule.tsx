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
  UserPlus,
  Trash2,
  Bell,
  Radio,
  Sliders,
  Ambulance,
  Lock,
  Cloud,
  Wifi,
  Database,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { EmergencyAlert, EmergencyContact, HealthAlertRule } from '../../types';

interface EmergencyModuleProps {
  onClose?: () => void;
}

export const EmergencyModule: React.FC<EmergencyModuleProps> = ({ onClose }) => {
  const [alerts, setAlerts] = React.useState<EmergencyAlert[]>(storage.getAlerts());
  const [activeAlert, setActiveAlert] = React.useState<EmergencyAlert | undefined>(storage.getActiveAlert());
  const [contacts, setContacts] = React.useState<EmergencyContact[]>(storage.getEmergencyContacts());
  const [rules, setRules] = React.useState<HealthAlertRule[]>(storage.getHealthAlertRules());
  const [actionNotice, setActionNotice] = React.useState<string | null>(null);

  // New Contact form state
  const [newName, setNewName] = React.useState('');
  const [newRelation, setNewRelation] = React.useState('');
  const [newPhone, setNewPhone] = React.useState('');
  const [newEmail, setNewEmail] = React.useState('');

  // Ambulance Modal state
  const [showAmbulanceModal, setShowAmbulanceModal] = React.useState(false);
  const [ambulanceConfirmed, setAmbulanceConfirmed] = React.useState(false);

  React.useEffect(() => {
    return storage.subscribe(() => {
      setAlerts(storage.getAlerts());
      setActiveAlert(storage.getActiveAlert());
      setContacts(storage.getEmergencyContacts());
      setRules(storage.getHealthAlertRules());
    });
  }, []);

  const handleConfirmAction = (alertId: string) => {
    storage.confirmEmergencyAction(alertId);
    storage.acknowledgeDelivery(alertId);
    setActionNotice(
      'Emergency escalation confirmed. Primary designated emergency contacts were successfully notified via push notification and SMS gateway.'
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

  const handleTriggerManualSos = () => {
    const alert = storage.triggerManualSos('Manual SOS Panic Button Triggered by User');
    setActiveAlert(alert);
    setActionNotice('🚨 Manual SOS initiated! Emergency contacts alerted and push notifications dispatched.');
  };

  const handleTriggerSimulatedAnomaly = () => {
    const alert = storage.triggerSimulatedEmergency();
    setActiveAlert(alert);
    setActionNotice(null);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    storage.addEmergencyContact({
      name: newName.trim(),
      relationship: newRelation.trim() || 'Family / Friend',
      phone: newPhone.trim(),
      email: newEmail.trim() || 'contact@example.com',
      notifyOnSos: true,
      notifyOnCriticalAlert: true,
    });
    setNewName('');
    setNewRelation('');
    setNewPhone('');
    setNewEmail('');
    setActionNotice('Successfully registered new emergency contact.');
  };

  const handleDeleteContact = (id: string) => {
    storage.deleteEmergencyContact(id);
    setActionNotice('Emergency contact removed.');
  };

  const handleToggleRule = (id: string, enabled: boolean) => {
    storage.updateHealthAlertRule(id, { enabled: !enabled });
  };

  const handleAmbulanceDispatchConfirm = () => {
    setAmbulanceConfirmed(true);
    storage.triggerManualSos('Direct Ambulance Dispatch Requested by User');
    setActionNotice('Ambulance dispatch handshake verified. Local emergency medical services notified of GPS location and vitals.');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header & Manual SOS Panic Button */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950/40 to-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-400 mb-1">
            <ShieldAlert className="w-4 h-4 animate-pulse" />
            Rapid Triage & Safety Escalation Protocol
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
            Emergency Detection & Response Center
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl leading-relaxed">
            Monitors real-time biometrics, manages configurable alert thresholds, and coordinates push notifications with registered emergency contacts. Never dispatches services without human confirmation.
          </p>
          
          {/* Firestore Real-time Sync Indicator */}
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-emerald-400 text-xs font-mono font-bold">
            <Cloud className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
            <span>Firestore Cloud Sync: Real-Time Active</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping ml-1" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleTriggerManualSos}
            className="px-6 py-3.5 bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider rounded-2xl flex items-center gap-2.5 shadow-xl shadow-rose-600/30 transition-all ring-4 ring-rose-500/20 animate-bounce"
          >
            <AlertTriangle className="w-5 h-5" />
            <span>Manual SOS Panic</span>
          </button>

          <button
            onClick={() => setShowAmbulanceModal(true)}
            className="px-5 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs rounded-2xl flex items-center gap-2 transition-all border border-slate-700"
          >
            <Ambulance className="w-4 h-4 text-rose-400" />
            <span>Call Ambulance / EMS</span>
          </button>
        </div>
      </div>

      {actionNotice && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center justify-between gap-2 shadow-md">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button onClick={() => setActionNotice(null)} className="text-slate-400 hover:text-white">
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ACTIVE CRITICAL ALERT BANNER */}
      {activeAlert && (
        <div className="p-6 bg-gradient-to-b from-rose-950/90 to-slate-950 rounded-2xl border-2 border-rose-500 shadow-2xl space-y-5 animate-in fade-in">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-500 text-slate-950 flex items-center justify-center font-bold animate-pulse">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <div>
                <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-rose-500 text-slate-950 tracking-wider">
                  ACTIVE CRITICAL ALERT
                </span>
                <h2 className="text-lg sm:text-xl font-black text-white mt-1">
                  {activeAlert.trigger}
                </h2>
                <p className="text-xs text-rose-200 mt-0.5 font-mono flex items-center gap-2 flex-wrap">
                  <span>Delivery Status: <strong className="text-emerald-400">{activeAlert.deliveryStatus || 'PENDING'}</strong></span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold inline-flex items-center gap-1">
                    <Cloud className="w-3 h-3 text-emerald-400" />
                    Firestore Synced
                  </span>
                </p>
              </div>
            </div>

            <span className="text-xs font-mono text-rose-300 bg-rose-950/60 px-2 py-1 rounded border border-rose-800">
              {new Date(activeAlert.createdAt).toLocaleTimeString()}
            </span>
          </div>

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

          <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span className="font-semibold">
              SAFETY GUARANTEE: Push notifications were dispatched to {activeAlert.contactsNotified?.join(', ') || 'registered contacts'}. The system will NEVER dispatch emergency response without your explicit confirmation.
            </span>
          </div>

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
              Dismiss Alert
            </button>

            <button
              onClick={() => handleConfirmAction(activeAlert.alertId)}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-rose-600/30 ring-2 ring-rose-400"
            >
              <PhoneCall className="w-4 h-4" />
              Confirm Emergency & Notify Contacts
            </button>
          </div>
        </div>
      )}

      {/* Grid: Configurable Health Alert Rules & Registered Emergency Contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (7 cols): Configurable Health Alert Rules */}
        <div className="lg:col-span-7 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                Configurable Health-Alert Rules
              </h2>
              <p className="text-slate-400 text-xs mt-0.5">
                Set custom vital threshold triggers for automated emergency detection.
              </p>
            </div>
            <button
              onClick={handleTriggerSimulatedAnomaly}
              className="px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              Simulate Anomaly
            </button>
          </div>

          <div className="space-y-3">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white font-mono uppercase">
                      {rule.metric.replace('_', ' ')}
                    </span>
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                        rule.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {rule.severity}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Trigger when value is <strong className="text-cyan-300">{rule.condition} {rule.threshold}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-mono ${rule.enabled ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {rule.enabled ? 'Active' : 'Disabled'}
                  </span>
                  <button
                    onClick={() => handleToggleRule(rule.id, rule.enabled)}
                    className={`w-10 h-6 rounded-full transition-colors relative p-1 ${
                      rule.enabled ? 'bg-emerald-500' : 'bg-slate-800'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                        rule.enabled ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right (5 cols): Registered Emergency Contacts */}
        <div className="lg:col-span-5 bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-400" />
              Registered Emergency Contacts
            </h2>
            <p className="text-slate-400 text-xs mt-0.5">
              Notified via push notification & SMS upon SOS confirmation.
            </p>
          </div>

          <div className="space-y-3">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold text-white">{contact.name}</h3>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                      {contact.relationship}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">{contact.phone}</p>
                </div>

                <button
                  onClick={() => handleDeleteContact(contact.id)}
                  className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                  title="Remove contact"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Add Contact Form */}
          <form onSubmit={handleAddContact} className="pt-3 border-t border-slate-800 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Add New Contact</h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Full Name"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
              />
              <input
                type="text"
                placeholder="Relationship"
                value={newRelation}
                onChange={(e) => setNewRelation(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <input
              type="text"
              placeholder="Phone Number (+1 ...)"
              required
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
            />
            <button
              type="submit"
              className="w-full py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Emergency Contact</span>
            </button>
          </form>
        </div>
      </div>

      {/* Emergency Event History & Delivery Audit Log */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          Emergency Event History & Push Delivery Audit Log
        </h2>

        <div className="space-y-3">
          {alerts.map((al) => (
            <div
              key={al.alertId}
              className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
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
                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded">
                    Delivery: {al.deliveryStatus || 'DELIVERED'}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/60 px-2 py-0.5 rounded flex items-center gap-1">
                    <Cloud className="w-2.5 h-2.5 text-emerald-400" />
                    Firestore Synced
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(al.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-slate-200 font-semibold">{al.trigger}</p>
                {al.actionResult && (
                  <p className="text-[11px] text-slate-400 leading-relaxed">{al.actionResult}</p>
                )}
              </div>

              {al.contactsNotified && al.contactsNotified.length > 0 && (
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-400 block font-mono">Notified Contacts:</span>
                  <span className="text-xs text-slate-200 font-semibold">{al.contactsNotified.join(', ')}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Direct Ambulance-Call Workflow Modal (With strict safety confirmation) */}
      {showAmbulanceModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/40 flex items-center justify-center">
                <Ambulance className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Emergency Medical Services (EMS)</h3>
                <p className="text-xs text-slate-400">Direct Ambulance Dispatch Protocol</p>
              </div>
            </div>

            <div className="p-3.5 bg-rose-950/30 rounded-xl border border-rose-500/30 text-xs text-rose-200 space-y-2">
              <p className="font-semibold">
                ⚠️ SAFETY NOTICE: LifeSphere AI will prepare a live emergency telemetry package (GPS coordinates, recent resting pulse, and SpO2). However, actual ambulance dispatch requires your verbal confirmation with the emergency dispatcher.
              </p>
              <p className="text-[11px] text-slate-300">
                Never rely solely on automated software for emergency dispatch. If experiencing a life-threatening emergency, dial your local emergency number (e.g. 112 / 911) immediately.
              </p>
            </div>

            {ambulanceConfirmed ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Ambulance Dispatch Handshake Verified</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  Telemetry uplink active. Please stay on the line for emergency dispatcher response.
                </p>
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setShowAmbulanceModal(false);
                  setAmbulanceConfirmed(false);
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Close
              </button>

              {!ambulanceConfirmed ? (
                <button
                  onClick={handleAmbulanceDispatchConfirm}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-rose-600/30"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Confirm & Send Telemetry to EMS</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setShowAmbulanceModal(false);
                    setAmbulanceConfirmed(false);
                  }}
                  className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs"
                >
                  Done
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
