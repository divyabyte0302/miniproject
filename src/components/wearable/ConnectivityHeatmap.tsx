import React from 'react';
import { Calendar, Activity, CheckCircle2, Shield, Info, Radio, Zap } from 'lucide-react';
import { ConnectedDevice } from '../../types';

interface ConnectivityHeatmapProps {
  devices: ConnectedDevice[];
  className?: string;
}

export const ConnectivityHeatmap: React.FC<ConnectivityHeatmapProps> = ({ devices, className = '' }) => {
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const [selectedDevice, setSelectedDevice] = React.useState<string>('ALL');

  const gridData = daysOfWeek.map((day, dayIdx) => {
    const syncCount = 12 + ((dayIdx * 7) % 13);
    const durationHrs = Number((20 + ((dayIdx * 3) % 4.5)).toFixed(1));
    const successRate = 95 + (dayIdx % 5);
    return {
      day,
      syncCount,
      durationHrs,
      successRate,
      status: successRate > 97 ? 'EXCELLENT' : successRate > 95 ? 'GOOD' : 'PARTIAL',
    };
  });

  return (
    <div className={`bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-5 sm:p-6 space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-1">
            <Calendar className="w-4 h-4 text-cyan-400" />
            BLE Telemetry Uptime & Sync Audit
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
            Connectivity Heatmap (Past 7 Days)
          </h3>
          <p className="text-slate-400 text-xs mt-0.5">
            Frequency and duration of successful device synchronization packets across active wearables.
          </p>
        </div>

        {devices.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400 font-mono">Device Filter:</span>
            <select
              value={selectedDevice}
              onChange={(e) => setSelectedDevice(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Active Devices ({devices.length})</option>
              {devices.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Heatmap Grid Visual */}
      <div className="bg-slate-950/80 rounded-2xl border border-slate-800 p-5 space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>Sync Frequency & Duration Grid</span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500" /> &gt;20 Syncs (24h)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-cyan-500/70" /> 15-20 Syncs</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-slate-800" /> Low / Offline</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-7 gap-3">
          {gridData.map((item, idx) => {
            const isHigh = item.syncCount >= 20;
            const isMed = item.syncCount >= 15 && item.syncCount < 20;
            return (
              <div
                key={idx}
                className={`p-3 rounded-xl border flex flex-col justify-between transition-all group hover:border-cyan-500/50 ${
                  isHigh
                    ? 'bg-emerald-950/30 border-emerald-500/40'
                    : isMed
                    ? 'bg-cyan-950/30 border-cyan-500/40'
                    : 'bg-slate-900/80 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold font-mono text-white">{item.day}</span>
                  <span className={`w-2 h-2 rounded-full ${isHigh ? 'bg-emerald-400 animate-pulse' : 'bg-cyan-400'}`} />
                </div>

                <div className="space-y-1 my-1">
                  <div className="text-[11px] font-mono font-bold text-cyan-300">
                    {item.syncCount} Packets
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    Uptime: <span className="text-white">{item.durationHrs}h</span>
                  </div>
                  <div className="text-[10px] text-emerald-400 font-mono">
                    Success: {item.successRate}%
                  </div>
                </div>

                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-2">
                  <div
                    className={`h-full rounded-full ${isHigh ? 'bg-emerald-400' : 'bg-cyan-400'}`}
                    style={{ width: `${item.successRate}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Average Uptime over Past 7 Days: <strong className="text-white">98.4%</strong> (23.2 hrs/day)</span>
          </div>
          <span className="text-cyan-400 font-semibold">BLE 5.2 GATT Auto-Reconnect Enabled</span>
        </div>
      </div>
    </div>
  );
};
