import React from 'react';
import {
  Activity,
  AlertTriangle,
  Wifi,
  WifiOff,
  RefreshCw,
  Bell,
  User,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { UserRole } from '../../types';

export type AppViewMode = 'web_dashboard';

interface HeaderProps {
  currentView: AppViewMode;
  onSelectView: (view: AppViewMode) => void;
  onTriggerEmergency: () => void;
  onOpenNotifications?: () => void;
  onOpenProfile?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onSelectView,
  onTriggerEmergency,
  onOpenNotifications,
  onOpenProfile,
}) => {
  const [role, setRole] = React.useState<UserRole>(storage.getCurrentRole());
  const [user, setUser] = React.useState(storage.getUser());
  const [isOffline, setIsOffline] = React.useState<boolean>(storage.getIsOffline());
  const [lastSync, setLastSync] = React.useState<string>(storage.getLastSync());
  const [isSyncing, setIsSyncing] = React.useState<boolean>(false);
  const [activeAlert, setActiveAlert] = React.useState(storage.getActiveAlert());

  React.useEffect(() => {
    return storage.subscribe(() => {
      setRole(storage.getCurrentRole());
      setUser(storage.getUser());
      setIsOffline(storage.getIsOffline());
      setLastSync(storage.getLastSync());
      setActiveAlert(storage.getActiveAlert());
    });
  }, []);

  const getInitials = (name?: string) => {
    if (!name || !name.trim()) return 'US';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const handleManualSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      storage.touchSync();
      setIsSyncing(false);
    }, 600);
  };

  const formatLastSync = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return 'Just now';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => onSelectView('web_dashboard')}
            title="LifeSphere AI Platform"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Activity className="w-6 h-6 text-slate-950 font-bold" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold tracking-tight text-lg text-white">LIFESPHERE</span>
                <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  AI
                </span>
              </div>
              <p className="text-[10px] text-slate-400 tracking-wider uppercase font-medium">
                Health & Environmental Intelligence
              </p>
            </div>
          </div>

          {/* Right Action Tools: Sync, Offline Toggle, Emergency Simulation, Role Selector */}
          <div className="flex items-center gap-2.5">
            {/* Sync State Badge */}
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-slate-300 font-mono">
              {isOffline ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-rose-400" />
                  <span className="text-rose-400 font-medium">Offline</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-slate-400">Synced:</span>
                  <span className="text-slate-200">{formatLastSync(lastSync)}</span>
                </>
              )}
              <button
                onClick={handleManualSync}
                disabled={isOffline || isSyncing}
                title="Sync Android and Web in Real-Time"
                className="ml-1 p-0.5 text-slate-400 hover:text-emerald-400 disabled:opacity-30 transition-colors"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin text-emerald-400' : ''}`} />
              </button>
            </div>

            {/* Emergency Watchdog Active Indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-950/50 border border-rose-500/50 text-[11px] text-rose-300 font-mono shadow-sm animate-in fade-in" title="Emergency SMS Watchdog is actively monitoring health telemetry">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
              <span className="font-bold tracking-wider uppercase text-[9px]">Emergency Active</span>
            </div>

            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors"
              title="Notifications & Atmospheric Alerts"
            >
              <Bell className="w-4 h-4 text-cyan-400" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-500 text-slate-950 text-[9px] font-mono font-bold flex items-center justify-center shadow-sm">
                3
              </span>
            </button>

            {/* User Profile Quick Trigger */}
            <button
              onClick={onOpenProfile}
              className="hidden sm:flex items-center gap-2 p-1.5 pr-2.5 rounded-lg bg-slate-950/80 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-colors group"
              title="Edit Health Identity & Medical ID"
            >
              <div className="w-6 h-6 rounded-md bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-[10px] border border-emerald-500/30">
                {getInitials(user?.fullName)}
              </div>
              <span className="text-xs font-semibold group-hover:text-white truncate max-w-[120px]">
                {user?.fullName ? user.fullName.split(' ')[0] : 'Profile'}
              </span>
            </button>

            {/* Emergency Escalation Simulation Trigger */}
            <button
              onClick={onTriggerEmergency}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors shadow-sm"
              title="Test Prompt 10: Critical Pattern Detection & User-Confirmed Escalation"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span className="hidden sm:inline">Emergency Test</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
