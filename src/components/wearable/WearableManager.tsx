import React from 'react';
import {
  Watch,
  Activity,
  Battery,
  RefreshCw,
  Power,
  Shield,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Plus,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { wearableService } from '../../services/wearableService';
import { ConnectedDevice } from '../../types';

export const WearableManager: React.FC = () => {
  const [devices, setDevices] = React.useState<ConnectedDevice[]>(storage.getDevices());
  const [isSyncing, setIsSyncing] = React.useState(false);
  const [syncFeedback, setSyncFeedback] = React.useState<string | null>(null);

  React.useEffect(() => {
    return storage.subscribe(() => {
      setDevices(storage.getDevices());
    });
  }, []);

  const handleSyncAll = async () => {
    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      const res = await wearableService.synchronizeAllDevices();
      setSyncFeedback(`Successfully synchronized ${res.syncedCount} telemetry points at ${res.timestamp}.`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleToggleDevice = (deviceId: string) => {
    wearableService.toggleDevice(deviceId);
  };

  const handleToggleMetric = (deviceId: string, metric: keyof ConnectedDevice['enabledMetrics']) => {
    wearableService.toggleMetric(deviceId, metric);
  };

  const metricLabels: Record<keyof ConnectedDevice['enabledMetrics'], string> = {
    steps: 'Daily Step Count',
    heartRate: 'Continuous Heart Rate (PPG)',
    restingHeartRate: 'Nocturnal Resting Heart Rate',
    sleep: 'Sleep Stages & Architecture',
    activity: 'Active Aerobic Duration',
    calories: 'Active Caloric Expenditure',
    bloodOxygen: 'Peripheral Oxygen Saturation (SpO2)',
    bodyTemperature: 'Wrist / Skin Temperature',
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
              <Watch className="w-4 h-4" />
              Wearable & Biometric Abstraction Layer
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">Connected Wearable Devices</h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
              LifeSphere AI standardizes biometric telemetry across manufacturers (Google Health Connect, Garmin, Apple Health, Oura) using a secure abstraction protocol.
            </p>
          </div>

          <button
            onClick={handleSyncAll}
            disabled={isSyncing}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/20 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Synchronizing Sensors...' : 'Sync All Wearables Now'}
          </button>
        </div>

        {syncFeedback && (
          <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{syncFeedback}</span>
          </div>
        )}

        {/* Permission & Privacy Notice */}
        <div className="mt-4 p-3 bg-slate-950/70 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-start gap-2.5">
          <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-slate-200">Granular Sensor Authorization:</span>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
              In accordance with Android Health Connect guidelines, LifeSphere requests permission only for selected telemetry channels. You can toggle individual sensors or disconnect devices anytime.
            </p>
          </div>
        </div>
      </div>

      {/* Paired Devices List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {devices.map((device) => {
          const isConnected = device.status === 'connected';
          return (
            <div
              key={device.id}
              className={`p-5 rounded-2xl border transition-all ${
                isConnected
                  ? 'bg-slate-900/90 border-slate-800 shadow-lg'
                  : 'bg-slate-950/50 border-slate-800/60 opacity-70'
              }`}
            >
              {/* Device Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isConnected
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    <Watch className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white leading-tight">{device.name}</h2>
                    <p className="text-[11px] text-slate-400">{device.brand}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleToggleDevice(device.id)}
                  className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                    isConnected
                      ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                      : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                  }`}
                  title={isConnected ? 'Disconnect Device' : 'Connect Device'}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span className="text-[10px]">{isConnected ? 'Disconnect' : 'Connect'}</span>
                </button>
              </div>

              {/* Status details */}
              <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 bg-slate-950/70 rounded-lg border border-slate-800/60">
                  <span className="text-[10px] text-slate-400 block">Battery Level</span>
                  <div className="flex items-center gap-1 mt-0.5 font-mono font-bold text-slate-200">
                    <Battery className="w-3 h-3 text-emerald-400" />
                    <span>{device.batteryLevel}%</span>
                  </div>
                </div>

                <div className="p-2 bg-slate-950/70 rounded-lg border border-slate-800/60">
                  <span className="text-[10px] text-slate-400 block">Last Synced</span>
                  <span className="text-[11px] font-medium text-slate-300 mt-0.5 block truncate">
                    {device.lastSync}
                  </span>
                </div>
              </div>

              {/* Granular Metric Permissions */}
              <div className="mt-4 pt-3 border-t border-slate-800/80">
                <p className="text-[11px] font-bold text-slate-300 mb-2 uppercase tracking-wider">
                  Authorized Sensor Channels
                </p>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {(Object.keys(device.enabledMetrics) as (keyof ConnectedDevice['enabledMetrics'])[]).map(
                    (metric) => {
                      const enabled = device.enabledMetrics[metric];
                      return (
                        <label
                          key={metric}
                          className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer transition-colors ${
                            enabled
                              ? 'bg-slate-950/60 text-slate-200 border border-slate-800'
                              : 'bg-slate-950/30 text-slate-500 border border-transparent'
                          }`}
                        >
                          <span className="text-[11px]">{metricLabels[metric]}</span>
                          <input
                            type="checkbox"
                            checked={enabled}
                            disabled={!isConnected}
                            onChange={() => handleToggleMetric(device.id, metric)}
                            className="w-3.5 h-3.5 rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 bg-slate-900"
                          />
                        </label>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
