import React from 'react';
import {
  LayoutDashboard,
  HeartPulse,
  Watch,
  FileText,
  Pill,
  CloudSun,
  TrendingUp,
  BrainCircuit,
  CalendarCheck2,
  UtensilsCrossed,
  ShieldAlert,
  ShieldCheck,
  Settings,
  Download,
  Satellite,
  Zap,
  Building2,
  Activity,
} from 'lucide-react';

import { storage } from '../../services/storage';
import { UserProfile } from '../../types';

export type WebTab =
  | 'dashboard'
  | 'digital_twin'
  | 'risk_prediction'
  | 'city_analytics'
  | 'safest_route'
  | 'measurements'
  | 'wearables'
  | 'records'
  | 'medications'
  | 'environment'
  | 'lifestyle'
  | 'trends'
  | 'ai_insights'
  | 'checkup'
  | 'diet_plan'
  | 'consent'
  | 'emergency'
  | 'settings';

interface SidebarProps {
  currentTab: WebTab;
  onSelectTab: (tab: WebTab) => void;
  isCollapsed?: boolean;
  onOpenProfile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  isCollapsed = false,
  onOpenProfile,
}) => {
  const [user, setUser] = React.useState<UserProfile>(storage.getUser());

  React.useEffect(() => {
    return storage.subscribe(() => {
      setUser(storage.getUser());
    });
  }, []);

  const getInitials = (name?: string) => {
    if (!name || !name.trim()) return 'US';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };
  const menuItems = [
    { id: 'dashboard', label: 'Health Dashboard', icon: LayoutDashboard },
    { id: 'digital_twin', label: 'AI Digital Twin', icon: Zap, badge: 'Bio-Avatar', highlight: true },
    { id: 'risk_prediction', label: 'Life Risk & ML Forecast', icon: BrainCircuit, badge: '1h-24h' },
    { id: 'safest_route', label: 'Clean Air Routing', icon: Satellite, badge: 'Sentinel-5P' },
    { id: 'city_analytics', label: 'City Analytics & Hazards', icon: Building2, badge: 'Hotspots' },
    { id: 'measurements', label: 'Vitals & Measurements', icon: HeartPulse },
    { id: 'wearables', label: 'Wearable Integration', icon: Watch, badge: '3 Paired' },
    { id: 'records', label: 'Medical Reports', icon: FileText },
    { id: 'medications', label: 'Medications & Rx', icon: Pill },
    { id: 'environment', label: 'Environmental Data', icon: CloudSun, badge: 'AQI 38' },
    { id: 'lifestyle', label: 'Lifestyle & Habits', icon: Activity, badge: 'Daily' },
    { id: 'trends', label: 'Health Trends', icon: TrendingUp },
    { id: 'ai_insights', label: 'AI Observations', icon: BrainCircuit, badge: 'Explainable' },
    { id: 'checkup', label: 'Monthly Check-up', icon: CalendarCheck2 },
    { id: 'diet_plan', label: 'Health & Diet Plan', icon: UtensilsCrossed },
    { id: 'emergency', label: 'Emergency Support', icon: ShieldAlert },
    { id: 'consent', label: 'Consent & Privacy', icon: ShieldCheck },
    { id: 'settings', label: 'Settings & Export', icon: Settings },
  ];

  return (
    <aside
      className={`bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col justify-between shrink-0 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-4rem)]">
        <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Navigation
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id as WebTab)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
              title={item.label}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                {!isCollapsed && <span>{item.label}</span>}
              </div>

              {!isCollapsed && item.badge && (
                <span
                  className={`px-1.5 py-0.5 text-[9px] font-semibold rounded-md ${
                    item.highlight
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 border border-slate-700/60'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {!isCollapsed && (
        <div
          onClick={onOpenProfile}
          className={`p-4 border-t border-slate-800/80 bg-slate-950/40 ${
            onOpenProfile ? 'cursor-pointer hover:bg-slate-800/40 transition-colors' : ''
          }`}
          title="Click to view and edit profile"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs border border-emerald-500/30 shrink-0">
              {getInitials(user.fullName)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-slate-200 truncate">
                {user.fullName || 'User Profile'}
              </p>
              <p className="text-[10px] text-emerald-400 font-medium">Continuous Profile Active</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
