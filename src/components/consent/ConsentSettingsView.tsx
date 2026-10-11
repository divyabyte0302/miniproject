import React from 'react';
import {
  ShieldCheck,
  Lock,
  Download,
  Trash2,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  FileText,
  UserX,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { ConsentSettings } from '../../types';

export const ConsentSettingsView: React.FC = () => {
  const [consent, setConsent] = React.useState<ConsentSettings>(storage.getConsent());
  const [saveNotice, setSaveNotice] = React.useState<string | null>(null);

  React.useEffect(() => {
    return storage.subscribe(() => {
      setConsent(storage.getConsent());
    });
  }, []);

  const handleToggle = (key: keyof Omit<ConsentSettings, 'userId' | 'updatedAt'>) => {
    const updated = { [key]: !consent[key] };
    storage.updateConsent(updated);
    setSaveNotice(`Updated permission for ${key}. Changes synchronized immediately.`);
    setTimeout(() => setSaveNotice(null), 3000);
  };

  const handleExportData = () => {
    const jsonStr = storage.exportAllData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifesphere_health_vault_export_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetData = () => {
    if (window.confirm('Are you sure you want to delete and reset all stored local data? This restores original clean state.')) {
      storage.resetAllData();
      alert('All personal health data and cache have been reset.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
          <ShieldCheck className="w-4 h-4" />
          Zero-Trust Privacy & Consent Architecture
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-white">Consent & Privacy Management</h1>
        <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
          You hold exclusive sovereign control over your biometric data. All data collection and AI processing operate strictly under active user opt-ins.
        </p>
      </div>

      {saveNotice && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveNotice}</span>
        </div>
      )}

      {/* Granular Consents Grid */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">
          Granular Data & Processing Permissions
        </h2>

        <div className="space-y-3">
          {/* 1. Wearables */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
            <div className="max-w-xl">
              <h3 className="text-xs font-bold text-white">Wearable Sensor Telemetry</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Authorize collection of heart rate, sleep architecture, SpO2, and step counts from paired devices (Google Health Connect, Garmin, Apple Health).
              </p>
            </div>
            <button
              onClick={() => handleToggle('wearableData')}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                consent.wearableData ? 'bg-emerald-500 justify-end' : 'bg-slate-800 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-slate-950 shadow-md" />
            </button>
          </div>

          {/* 2. Medical Records */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
            <div className="max-w-xl">
              <h3 className="text-xs font-bold text-white">Medical Records & Clinical Documents</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Store encrypted diagnostic PDFs and lab reports in private cloud vaults for longitudinal biomarker comparison.
              </p>
            </div>
            <button
              onClick={() => handleToggle('medicalRecords')}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                consent.medicalRecords ? 'bg-emerald-500 justify-end' : 'bg-slate-800 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-slate-950 shadow-md" />
            </button>
          </div>

          {/* 3. Environmental Data */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
            <div className="max-w-xl">
              <h3 className="text-xs font-bold text-white">Hyperlocal Environmental Telemetry</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Acquire real-time atmospheric readings (AQI, PM2.5, UV index, pollen) to cross-correlate environmental exposure with physiological recovery.
              </p>
            </div>
            <button
              onClick={() => handleToggle('environmentalData')}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                consent.environmentalData ? 'bg-emerald-500 justify-end' : 'bg-slate-800 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-slate-950 shadow-md" />
            </button>
          </div>

          {/* 4. AI Processing (Prompt 15: Revoke consent -> verify AI processing stops) */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
            <div className="max-w-xl">
              <h3 className="text-xs font-bold text-white flex items-center gap-2">
                <span>AI Pattern Modeling & Preventive Observations</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                  Instant Revocation
                </span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Execute explainable trend algorithms to highlight non-diagnostic physiological patterns and formulate personalized lifestyle plans.
              </p>
            </div>
            <button
              onClick={() => handleToggle('aiProcessing')}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                consent.aiProcessing ? 'bg-emerald-500 justify-end' : 'bg-slate-800 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-slate-950 shadow-md" />
            </button>
          </div>

          {/* 5. Doctor Portal Access */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
            <div className="max-w-xl">
              <h3 className="text-xs font-bold text-white">Authorized Physician Clinical Access</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Allow verified doctors (e.g. Dr. Sarah Mitchell) to inspect your vital timeline and post certified instructions.
              </p>
            </div>
            <button
              onClick={() => handleToggle('doctorAccess')}
              className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                consent.doctorAccess ? 'bg-emerald-500 justify-end' : 'bg-slate-800 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-slate-950 shadow-md" />
            </button>
          </div>
        </div>
      </div>

      {/* Export & Data Sovereignty Section */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">
          Data Portability & Sovereign Controls
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Download className="w-4 h-4 text-emerald-400" />
                Export Full Health Archive (JSON)
              </h3>
              <p className="text-[11px] text-slate-400 mt-1">
                Download a complete portable archive containing all wearable snapshots, lab documents, and audit logs.
              </p>
            </div>
            <button
              onClick={handleExportData}
              className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              Download Export File
            </button>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                <Trash2 className="w-4 h-4" />
                Account Reset & Data Purge
              </h3>
              <p className="text-[11px] text-slate-400 mt-1">
                Permanently purge local application cache and restore factory clean database state.
              </p>
            </div>
            <button
              onClick={handleResetData}
              className="py-2 px-3 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              Reset All Local Records
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
