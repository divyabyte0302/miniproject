import React from 'react';
import {
  Bell,
  X,
  CheckCircle2,
  AlertTriangle,
  Pill,
  Calendar,
  Watch,
  Satellite,
  ArrowRight,
  Trash2,
  Sparkles,
} from 'lucide-react';

export interface AppNotification {
  id: string;
  category: 'ATMOSPHERIC' | 'MEDICATION' | 'CHECKUP' | 'WEARABLE' | 'SYSTEM';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  priority: 'CRITICAL' | 'ELEVATED' | 'INFO';
  actionTarget?: string;
  actionLabel?: string;
}

const defaultNotifications: AppNotification[] = [
  {
    id: 'notif_1',
    category: 'ATMOSPHERIC',
    title: 'Satellite Clean-Air Bypass Available',
    message: 'Sentinel-5P detected industrial diesel drayage plume (AQI 148) near your destination. Safest route reduces inhaled particulate load by 68%.',
    timestamp: '12 minutes ago',
    isRead: false,
    priority: 'CRITICAL',
    actionTarget: 'safest_route',
    actionLabel: 'View Safest Route',
  },
  {
    id: 'notif_2',
    category: 'MEDICATION',
    title: 'Evening Regimen Reminder',
    message: 'Atorvastatin 20mg is scheduled for 8:00 PM with dinner. Current adherence: 94%.',
    timestamp: '45 minutes ago',
    isRead: false,
    priority: 'ELEVATED',
    actionTarget: 'medications',
    actionLabel: 'Log Dose',
  },
  {
    id: 'notif_3',
    category: 'CHECKUP',
    title: 'Monthly Clinical Check-up in 7 Days',
    message: 'Upcoming review with Dr. Sarah Mitchell, MD. Please record any symptom changes and check lab report readiness.',
    timestamp: '3 hours ago',
    isRead: false,
    priority: 'INFO',
    actionTarget: 'checkup',
    actionLabel: 'Checkup Details',
  },
  {
    id: 'notif_4',
    category: 'WEARABLE',
    title: 'Continuous Biometrics Synced',
    message: 'Google Pixel Watch 2 recorded 7.7 hours of sleep (88 restorative score) and resting pulse 62 bpm.',
    timestamp: '6 hours ago',
    isRead: true,
    priority: 'INFO',
    actionTarget: 'wearables',
    actionLabel: 'View Vitals',
  },
];

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: string) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
}) => {
  const [notifications, setNotifications] = React.useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem('lifesphere_notifs');
      return saved ? JSON.parse(saved) : defaultNotifications;
    } catch {
      return defaultNotifications;
    }
  });

  const [activeCategory, setActiveCategory] = React.useState<string>('ALL');

  React.useEffect(() => {
    try {
      localStorage.setItem('lifesphere_notifs', JSON.stringify(notifications));
    } catch {
      // storage error fallback
    }
  }, [notifications]);

  if (!isOpen) return null;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const clearNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const filtered = notifications.filter((n) => {
    if (activeCategory === 'ALL') return true;
    return n.category === activeCategory;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getCategoryIcon = (cat: AppNotification['category']) => {
    switch (cat) {
      case 'ATMOSPHERIC':
        return <Satellite className="w-4 h-4 text-cyan-400" />;
      case 'MEDICATION':
        return <Pill className="w-4 h-4 text-purple-400" />;
      case 'CHECKUP':
        return <Calendar className="w-4 h-4 text-emerald-400" />;
      case 'WEARABLE':
        return <Watch className="w-4 h-4 text-amber-400" />;
      default:
        return <Bell className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-3 sm:p-6 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center border border-cyan-500/20">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                Notifications
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500 text-slate-950">
                    {unreadCount} new
                  </span>
                )}
              </h2>
              <p className="text-[10px] text-slate-400">Environmental & clinical intelligence alerts</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
              >
                Mark Read
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="p-2.5 border-b border-slate-800 bg-slate-950/30 flex items-center gap-1 overflow-x-auto scrollbar-none text-[10px] font-semibold">
          {[
            ['ALL', 'All'],
            ['ATMOSPHERIC', 'Satellite 🛰️'],
            ['MEDICATION', 'Meds 💊'],
            ['CHECKUP', 'Checkup 🩺'],
            ['WEARABLE', 'Wearable ⌚'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setActiveCategory(id)}
              className={`px-2.5 py-1 rounded-lg whitespace-nowrap transition-colors ${
                activeCategory === id
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-slate-500 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs">All clear! No notifications in this category.</p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-2xl border transition-all space-y-2 ${
                  item.isRead
                    ? 'bg-slate-950/60 border-slate-800/80 opacity-80'
                    : 'bg-slate-950 border-cyan-500/40 shadow-md ring-1 ring-cyan-500/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-slate-900 border border-slate-800">
                      {getCategoryIcon(item.category)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white leading-tight">{item.title}</p>
                      <span className="text-[10px] text-slate-500 font-mono">{item.timestamp}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => clearNotification(item.id)}
                    className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                    title="Dismiss notification"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-[11px] text-slate-300 leading-relaxed">{item.message}</p>

                {item.actionTarget && (
                  <div className="pt-2 border-t border-slate-800/60 flex justify-end">
                    <button
                      onClick={() => {
                        if (item.actionTarget) {
                          onNavigateTab(item.actionTarget);
                          onClose();
                        }
                      }}
                      className="px-3 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold rounded-lg text-[10px] flex items-center gap-1 transition-colors"
                    >
                      <span>{item.actionLabel || 'View Details'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
