import React from 'react';
import {
  Activity,
  Smartphone,
  Globe,
  Stethoscope,
  Shield,
  Code2,
  CheckCircle2,
  AlertTriangle,
  Wifi,
  WifiOff,
  RefreshCw,
  Sparkles,
  Bell,
  User,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { UserRole } from '../../types';

export type AppViewMode =
  | 'web_dashboard'
  | 'android_mobile'
  | 'doctor_portal'
  | 'admin_portal'
  | 'landing_page'
  | 'flutter_code'
  | 'test_suite';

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
  const [isOffline, setIsOffline] = React.useState<boolean>(storage.getIsOffline());
  const [lastSync, setLastSync] = React.useState<string>(storage.getLastSync());
  const [isSyncing, setIsSyncing] = React.useState<boolean>(false);

  React.useEffect(() => {
    return storage.subscribe(() => {
      setRole(storage.getCurrentRole());
      setIsOffline(storage.getIsOffline());
      setLastSync(storage.getLastSync());
    });
  }, []);

  const handleRoleChange = (newRole: UserRole) => {
    storage.setCurrentRole(newRole);
    if (newRole === 'DOCTOR') {
      onSelectView('doctor_portal');
    } else if (newRole === 'ADMIN') {
      onSelectView('admin_portal');
    } else {
      if (currentView === 'doctor_portal' || currentView === 'admin_portal') {
        onSelectView('web_dashboard');
      }
    }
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
            onClick={() => onSelectView('landing_page')}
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

          {/* Mode Navigation Tabs */}
          <nav className="hidden xl:flex items-center gap-1 bg-slate-950/70 p-1 rounded-xl border border-slate-800/80">
            <button
              onClick={() => onSelectView('web_dashboard')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentView === 'web_dashboard'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              Responsive Web
            </button>
            <button
              onClick={() => onSelectView('android_mobile')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentView === 'android_mobile'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Android Mobile
            </button>
            <button
              onClick={() => onSelectView('doctor_portal')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentView === 'doctor_portal'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              Doctor Portal
            </button>
            <button
              onClick={() => onSelectView('admin_portal')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentView === 'admin_portal'
                  ? 'bg-purple-500 text-white shadow-md shadow-purple-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Admin
            </button>
            <button
              onClick={() => onSelectView('flutter_code')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentView === 'flutter_code'
                  ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Flutter Code
            </button>
            <button
              onClick={() => onSelectView('test_suite')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentView === 'test_suite'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Tests
            </button>
            <button
              onClick={() => onSelectView('landing_page')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentView === 'landing_page'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Landing
            </button>
          </nav>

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
                DS
              </div>
              <span className="text-xs font-semibold group-hover:text-white">Profile</span>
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

            {/* Role Switcher (RBAC) */}
            <div className="flex items-center gap-1 bg-slate-950/80 p-0.5 rounded-lg border border-slate-800 text-xs">
              <span className="px-2 py-1 text-[10px] text-slate-400 font-semibold uppercase hidden lg:inline">
                Role:
              </span>
              <button
                onClick={() => handleRoleChange('USER')}
                className={`px-2 py-1 rounded font-medium transition-all ${
                  role === 'USER'
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Patient
              </button>
              <button
                onClick={() => handleRoleChange('DOCTOR')}
                className={`px-2 py-1 rounded font-medium transition-all ${
                  role === 'DOCTOR'
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Doctor
              </button>
              <button
                onClick={() => handleRoleChange('ADMIN')}
                className={`px-2 py-1 rounded font-medium transition-all ${
                  role === 'ADMIN'
                    ? 'bg-purple-500 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Admin
              </button>
            </div>

            {/* Mobile View Switcher Dropdown */}
            <div className="xl:hidden">
              <select
                aria-label="Navigation View"
                value={currentView}
                onChange={(e) => onSelectView(e.target.value as AppViewMode)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                <option value="web_dashboard">🌐 Responsive Web</option>
                <option value="android_mobile">📱 Android Mobile</option>
                <option value="doctor_portal">🩺 Doctor Portal</option>
                <option value="admin_portal">🛡️ Admin Portal</option>
                <option value="flutter_code">📦 Flutter Code</option>
                <option value="test_suite">🧪 Tests</option>
                <option value="landing_page">✨ Landing</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
