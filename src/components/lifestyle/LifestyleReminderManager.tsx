import React from 'react';
import {
  Bell,
  BellRing,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Smartphone,
  X,
  Volume2,
} from 'lucide-react';
import { storage } from '../../services/storage';

export interface LifestyleReminderConfig {
  enabled: boolean;
  time: string; // '20:00'
  message: string;
}

const STORAGE_REMINDER_KEY = 'lifesphere_lifestyle_reminder_v1';

export const LifestyleReminderManager: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [config, setConfig] = React.useState<LifestyleReminderConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_REMINDER_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {}
    return {
      enabled: true,
      time: '20:00',
      message: 'Time to complete your daily lifestyle habits and maintain your streak!',
    };
  });

  const [toast, setToast] = React.useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = React.useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );

  // Save config
  const saveConfig = (updated: LifestyleReminderConfig) => {
    setConfig(updated);
    try {
      localStorage.setItem(STORAGE_REMINDER_KEY, JSON.stringify(updated));
    } catch {}
  };

  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setToast('Browser push notifications are not supported in this environment.');
      setTimeout(() => setToast(null), 3000);
      return;
    }

    try {
      const res = await Notification.requestPermission();
      setPermissionStatus(res);
      if (res === 'granted') {
        setToast('Notification permission granted successfully!');
        new Notification('LifeSphere Lifestyle Intelligence', {
          body: 'Daily habit reminders are now active.',
        });
      } else {
        setToast('Notification permission denied or dismissed.');
      }
      setTimeout(() => setToast(null), 3000);
    } catch (err: any) {
      setToast(`Permission error: ${err?.message || 'Failed'}`);
      setTimeout(() => setToast(null), 3000);
    }
  };

  // Timer check every 30 seconds for reminder trigger
  React.useEffect(() => {
    if (!config.enabled) return;

    const interval = setInterval(() => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${hours}:${minutes}`;

      if (currentTimeStr === config.time) {
        // Trigger toast and browser notification if permitted
        setToast(`🔔 Habit Reminder: ${config.message}`);
        
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
          new Notification('LifeSphere Habit Reminder', {
            body: config.message,
            icon: '/favicon.ico',
          });
        }
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [config]);

  const formatTime12h = (time24: string) => {
    const [h, m] = time24.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${period}`;
  };

  return (
    <div className={`bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-5 sm:p-6 space-y-4 ${className}`}>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in">
          <BellRing className="w-5 h-5 animate-bounce" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1">
            <Bell className="w-4 h-4 text-amber-400 animate-pulse" />
            Daily Habit Logging Reminders
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
            Push Notification & Toast Reminder Schedule
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Configure a customized daily reminder time to ensure you never miss logging your hydration, medication, and wellness habits.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {permissionStatus !== 'granted' && (
            <button
              onClick={handleRequestPermission}
              className="px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-xl text-xs font-bold transition-all border border-amber-500/40"
            >
              Enable Browser Push
            </button>
          )}

          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="text-xs font-semibold text-slate-300">Status:</span>
            <span className={`text-xs font-bold font-mono ${config.enabled ? 'text-emerald-400' : 'text-slate-500'}`}>
              {config.enabled ? `Active (${formatTime12h(config.time)})` : 'Paused'}
            </span>
          </div>
        </div>
      </div>

      {/* Settings Form */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        {/* Toggle Enable */}
        <div className="p-4 bg-slate-950/70 rounded-xl border border-slate-800/90 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-white">Enable Reminder</p>
            <p className="text-[10px] text-slate-400">Trigger daily alert</p>
          </div>
          <button
            onClick={() => saveConfig({ ...config, enabled: !config.enabled })}
            className={`w-12 h-6 rounded-full transition-colors relative p-1 ${
              config.enabled ? 'bg-emerald-500' : 'bg-slate-800'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                config.enabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Time Selector */}
        <div className="p-4 bg-slate-950/70 rounded-xl border border-slate-800/90 space-y-1">
          <label className="text-xs font-bold text-white flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            Daily Reminder Time
          </label>
          <input
            type="time"
            value={config.time}
            onChange={(e) => saveConfig({ ...config, time: e.target.value })}
            className="w-full bg-slate-900 border border-slate-700 text-white font-mono text-xs rounded-lg px-3 py-2 outline-none focus:border-emerald-500"
          />
        </div>

        {/* Custom Message */}
        <div className="p-4 bg-slate-950/70 rounded-xl border border-slate-800/90 space-y-1">
          <label className="text-xs font-bold text-white flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Notification Prompt Message
          </label>
          <input
            type="text"
            value={config.message}
            onChange={(e) => saveConfig({ ...config, message: e.target.value })}
            placeholder="Enter reminder prompt..."
            className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-3 py-2 outline-none focus:border-emerald-500"
          />
        </div>
      </div>
    </div>
  );
};
