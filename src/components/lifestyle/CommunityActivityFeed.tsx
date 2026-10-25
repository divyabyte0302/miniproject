import React from 'react';
import {
  Activity,
  Flame,
  Heart,
  Sparkles,
  Trophy,
  Share2,
  CheckCircle2,
  Send,
  Smile,
  Award,
  Users,
} from 'lucide-react';
import { storage } from '../../services/storage';

export interface FeedItem {
  id: string;
  author: string;
  avatar: string;
  action: string;
  timestamp: string;
  likes: number;
  hasLiked?: boolean;
  cheerType: 'fire' | 'heart' | 'trophy' | 'clap';
}

const STORAGE_FEED_KEY = 'lifesphere_community_activity_feed_v1';

const DEFAULT_FEED_ITEMS: FeedItem[] = [
  {
    id: 'f1',
    author: 'Dr. Sarah Mitchell',
    avatar: '👩‍⚕️',
    action: 'reached a 30-day continuous medication and circadian hygiene streak!',
    timestamp: '15 mins ago',
    likes: 24,
    cheerType: 'trophy',
  },
  {
    id: 'f2',
    author: 'Alex Rivera',
    avatar: '🏃‍♂️',
    action: 'completed 10,000 steps and checked local AQI before outdoor cardio.',
    timestamp: '42 mins ago',
    likes: 18,
    cheerType: 'fire',
  },
  {
    id: 'f3',
    author: 'Anonymous Member',
    avatar: '⭐',
    action: 'unlocked the "Biometric Sovereign" 30-day badge with 100% adherence.',
    timestamp: '2 hours ago',
    likes: 31,
    cheerType: 'heart',
  },
  {
    id: 'f4',
    author: 'Elena Rostova',
    avatar: '🧘‍♀️',
    action: 'maintained strict blue-light cutoff 60 minutes before sleep for 7 consecutive days.',
    timestamp: '3 hours ago',
    likes: 12,
    cheerType: 'clap',
  },
];

export const CommunityActivityFeed: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [feed, setFeed] = React.useState<FeedItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FEED_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_FEED_ITEMS;
  });

  const [newStatus, setNewStatus] = React.useState('');
  const [toast, setToast] = React.useState<string | null>(null);

  const saveFeed = (updated: FeedItem[]) => {
    setFeed(updated);
    try {
      localStorage.setItem(STORAGE_FEED_KEY, JSON.stringify(updated));
    } catch {}
  };

  const handleLike = (id: string) => {
    const updated = feed.map((item) => {
      if (item.id === id) {
        const hasLiked = item.hasLiked;
        return {
          ...item,
          likes: hasLiked ? item.likes - 1 : item.likes + 1,
          hasLiked: !hasLiked,
        };
      }
      return item;
    });
    saveFeed(updated);
  };

  const handleShareMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStatus.trim()) return;

    const user = storage.getUser();
    const newItem: FeedItem = {
      id: `f_${Date.now()}`,
      author: user.fullName || 'You (Divya)',
      avatar: '⭐',
      action: newStatus.trim(),
      timestamp: 'Just now',
      likes: 1,
      hasLiked: true,
      cheerType: 'fire',
    };

    saveFeed([newItem, ...feed]);
    setNewStatus('');
    setToast('Successfully shared your milestone to the community feed!');
    setTimeout(() => setToast(null), 3000);
  };

  const getCheerIcon = (type: FeedItem['cheerType']) => {
    switch (type) {
      case 'fire':
        return '🔥';
      case 'heart':
        return '❤️';
      case 'trophy':
        return '🏆';
      case 'clap':
        return '👏';
    }
  };

  return (
    <div className={`bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-5 sm:p-6 space-y-5 ${className}`}>
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-500 text-slate-950 font-bold px-4 py-2 rounded-xl shadow-xl flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-1">
            <Activity className="w-4 h-4 text-amber-400 animate-pulse" />
            Social Pulse & Peer Encouragement
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Community Activity & Milestone Feed
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Discover real-time habit milestones achieved by community peers. Send likes, cheers, and share your own streak updates.
          </p>
        </div>

        <div className="px-3 py-2 bg-amber-950/60 border border-amber-800/80 rounded-xl flex items-center gap-2 shrink-0">
          <Users className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold text-amber-300 font-mono">Live Peer Network</span>
        </div>
      </div>

      {/* Share Milestone Input Form */}
      <form onSubmit={handleShareMilestone} className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value)}
          placeholder="Share your habit milestone or streak update with the community..."
          className="flex-1 bg-slate-900 border border-slate-700 text-white text-xs rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-500 placeholder-slate-500"
        />
        <button
          type="submit"
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Share Milestone</span>
        </button>
      </form>

      {/* Feed List */}
      <div className="space-y-3">
        {feed.map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-slate-700"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center text-xl shrink-0 shadow-inner">
                {item.avatar}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">{item.author}</span>
                  <span className="text-[10px] text-slate-500 font-mono">{item.timestamp}</span>
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-snug">
                  {item.action}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                onClick={() => handleLike(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border ${
                  item.hasLiked
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                }`}
                title="Cheer for this accomplishment"
              >
                <span>{getCheerIcon(item.cheerType)}</span>
                <span className="font-mono font-bold">{item.likes}</span>
                <span className="text-[10px]">{item.hasLiked ? 'Cheered' : 'Cheer'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
