import React from 'react';
import {
  Shield,
  Activity,
  Server,
  Database,
  Users,
  Lock,
  Cpu,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { AuditLog } from '../../types';

export const AdminPortal: React.FC = () => {
  const [logs, setLogs] = React.useState<AuditLog[]>(storage.getAuditLogs());
  const [filterAction, setFilterAction] = React.useState<string>('ALL');

  React.useEffect(() => {
    return storage.subscribe(() => {
      setLogs(storage.getAuditLogs());
    });
  }, []);

  const systemMetrics = {
    activeUsersCount: 14820,
    apiStatus: 'Operational (99.98% Uptime)',
    aiEngineStatus: 'Online (Gemini 2.5 Inference Pipeline)',
    firestoreStatus: 'Healthy (Enterprise Edition)',
    storageUsageGb: '48.2 GB / 250 GB',
    securityEventsCount: 0,
    totalAuditEvents: logs.length + 1890,
  };

  const filteredLogs = filterAction === 'ALL' ? logs : logs.filter((l) => l.action.includes(filterAction));

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Admin Header */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-400 mb-1">
            <Shield className="w-4 h-4" />
            Infrastructure & ABAC Security Administration
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">System Admin Web Portal</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            Monitors real-time API uptime, AI service latency, and immutable access trails under Zero-Trust least privilege.
          </p>
        </div>

        <div className="p-3 bg-purple-950/40 border border-purple-800/60 rounded-xl text-xs text-purple-300">
          <span className="font-semibold block">Least-Privilege Guard:</span>
          <span className="text-[11px] text-slate-400">Administrators are barred from raw patient medical records.</span>
        </div>
      </div>

      {/* Admin KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Active Platform Users</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{systemMetrics.activeUsersCount.toLocaleString()}</div>
          <span className="text-[11px] text-emerald-400 mt-1 block">+142 onboarded today</span>
        </div>

        <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">API Core Services</span>
            <Server className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-base font-bold text-emerald-400">{systemMetrics.apiStatus.split(' ')[0]}</div>
          <span className="text-[11px] text-slate-400 mt-1 block">99.98% SLO compliance</span>
        </div>

        <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">AI Service Pipeline</span>
            <Cpu className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-base font-bold text-cyan-400">Online</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Explainable Engine v2.4</span>
        </div>

        <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Secure Storage Pool</span>
            <Database className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-sm font-bold text-white font-mono">{systemMetrics.storageUsageGb}</div>
          <span className="text-[11px] text-slate-400 mt-1 block">Encrypted at rest (AES-256)</span>
        </div>
      </div>

      {/* Immutable Security Audit Trail (Prompt 11 & Prompt 4) */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" />
              Immutable Access & Audit Logs
            </h2>
            <p className="text-xs text-slate-400">
              Captures every authentication event, report access, consent update, and emergency escalation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter audit logs"
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
            >
              <option value="ALL">All Actions</option>
              <option value="USER_LOGIN">User Logins</option>
              <option value="DOCTOR">Doctor Access</option>
              <option value="CONSENT">Consent Changes</option>
              <option value="EMERGENCY">Emergency Actions</option>
              <option value="WEARABLE">Wearable Sync</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Actor / Role</th>
                <th className="p-3">Action Event</th>
                <th className="p-3">Resource Target</th>
                <th className="p-3">Client Session</th>
                <th className="p-3">Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30">
                  <td className="p-3 text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  <td className="p-3">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        log.actorRole === 'DOCTOR'
                          ? 'bg-cyan-500/20 text-cyan-300'
                          : log.actorRole === 'ADMIN'
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {log.actorRole}
                    </span>
                  </td>
                  <td className="p-3 font-semibold text-slate-200">{log.action}</td>
                  <td className="p-3 text-slate-400">{log.resourceType}</td>
                  <td className="p-3 text-slate-500 text-[10px]">{log.ipAddress}</td>
                  <td className="p-3 text-slate-300 font-sans max-w-xs truncate">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
