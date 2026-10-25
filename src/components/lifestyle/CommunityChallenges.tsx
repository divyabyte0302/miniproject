import React from 'react';
import {
  Users,
  Trophy,
  Flame,
  CheckCircle2,
  Plus,
  Award,
  ShieldCheck,
  Zap,
  TrendingUp,
  Heart,
  Globe,
  Sparkles,
  Check,
} from 'lucide-react';
import { storage } from '../../services/storage';

export interface ChallengeParticipant {
  id: string;
  name: string;
  avatar: string;
  streakDays: number;
  adherenceRate: number;
  isCurrentUser?: boolean;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  description: string;
  category: 'AIR_QUALITY' | 'NUTRITION' | 'HYDRATION' | 'SLEEP' | 'CARDIO';
  icon: string;
  totalParticipants: number;
  rewardBadge: string;
  isJoined: boolean;
  userProgressPct: number;
  participants: ChallengeParticipant[];
}

const STORAGE_CHALLENGES_KEY = 'lifesphere_community_challenges_v1';

const DEFAULT_CHALLENGES: CommunityChallenge[] = [
  {
    id: 'c1',
    title: '30-Day Clean Air & Low-Particulate Outdoor Cardio',
    description: 'Monitor daily AQI, schedule workouts during low-pollution windows, and protect cardiovascular efficiency against particulate smog.',
    category: 'AIR_QUALITY',
    icon: 'wind',
    totalParticipants: 1248,
    rewardBadge: 'Atmospheric Guardian',
    isJoined: true,
    userProgressPct: 70,
    participants: [
      { id: 'p1', name: 'Dr. Sarah Mitchell', avatar: '👩‍⚕️', streakDays: 28, adherenceRate: 98 },
      { id: 'p2', name: 'Alex Rivera', avatar: '🏃‍♂️', streakDays: 22, adherenceRate: 95 },
      { id: 'p3', name: 'You (Divya)', avatar: '⭐', streakDays: 14, adherenceRate: 88, isCurrentUser: true },
      { id: 'p4', name: 'Marcus Vance', avatar: '🚴‍♂️', streakDays: 12, adherenceRate: 84 },
      { id: 'p5', name: 'Elena Rostova', avatar: '🧘‍♀️', streakDays: 9, adherenceRate: 80 },
    ],
  },
  {
    id: 'c2',
    title: 'Mediterranean Anti-Inflammatory Nutrition Quest',
    description: 'Consume polyphenol-rich foods, dark leafy greens, and omega-3 fatty acids daily to neutralize systemic oxidative stress.',
    category: 'NUTRITION',
    icon: 'apple',
    totalParticipants: 2150,
    rewardBadge: 'Antioxidant Sovereign',
    isJoined: true,
    userProgressPct: 80,
    participants: [
      { id: 'p6', name: 'Chen Wei', avatar: '🥗', streakDays: 31, adherenceRate: 100 },
      { id: 'p7', name: 'You (Divya)', avatar: '⭐', streakDays: 16, adherenceRate: 90, isCurrentUser: true },
      { id: 'p8', name: 'Hannah Abbott', avatar: '🥑', streakDays: 15, adherenceRate: 89 },
      { id: 'p9', name: 'David Kim', avatar: '🍵', streakDays: 11, adherenceRate: 85 },
    ],
  },
  {
    id: 'c3',
    title: 'Circadian Rhythm Sleep & Blue Light Cutoff',
    description: 'Zero screens 60 minutes before bedtime and consistent 8-hour sleep duration for maximal nocturnal mitochondrial repair.',
    category: 'SLEEP',
    icon: 'moon',
    totalParticipants: 980,
    rewardBadge: 'Melatonin Master',
    isJoined: false,
    userProgressPct: 0,
    participants: [
      { id: 'p10', name: 'Liam O’Connor', avatar: '🌙', streakDays: 40, adherenceRate: 99 },
      { id: 'p11', name: 'Sofia Lopez', avatar: '💤', streakDays: 25, adherenceRate: 92 },
      { id: 'p12', name: 'Zane Malik', avatar: '🌌', streakDays: 18, adherenceRate: 86 },
    ],
  },
];

export const CommunityChallenges: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [challenges, setChallenges] = React.useState<CommunityChallenge[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CHALLENGES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return DEFAULT_CHALLENGES;
  });

  const [toast, setToast] = React.useState<string | null>(null);
  const [selectedChallengeId, setSelectedChallengeId] = React.useState<string>('c1');

  const saveChallenges = (updated: CommunityChallenge[]) => {
    setChallenges(updated);
    try {
      localStorage.setItem(STORAGE_CHALLENGES_KEY, JSON.stringify(updated));
    } catch {}
  };

  const handleToggleJoin = (id: string, title: string) => {
    const updated = challenges.map((c) => {
      if (c.id === id) {
        const nextJoined = !c.isJoined;
        setToast(nextJoined ? `Successfully joined "${title}"!` : `Left challenge "${title}".`);
        setTimeout(() => setToast(null), 3000);
        return {
          ...c,
          isJoined: nextJoined,
          userProgressPct: nextJoined ? 50 : 0,
          totalParticipants: nextJoined ? c.totalParticipants + 1 : c.totalParticipants - 1,
        };
      }
      return c;
    });
    saveChallenges(updated);
  };

  const activeChallenge = challenges.find((c) => c.id === selectedChallengeId) || challenges[0];

  return (
    <div className={`bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl p-5 sm:p-6 space-y-6 ${className}`}>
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
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
            <Globe className="w-4 h-4 text-emerald-400 animate-pulse" />
            Social Health & Peer Motivation
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Community Challenges & Collective Leaderboard
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Opt-in to shared habit goals with other health-conscious members, climb the collective leaderboard, and unlock achievement badges.
          </p>
        </div>

        <div className="px-3 py-2 bg-emerald-950/60 border border-emerald-800/80 rounded-xl flex items-center gap-2 shrink-0">
          <Users className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-emerald-300 font-mono">4,378 Active Community Peers</span>
        </div>
      </div>

      {/* Challenge Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {challenges.map((challenge) => (
          <div
            key={challenge.id}
            onClick={() => setSelectedChallengeId(challenge.id)}
            className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
              selectedChallengeId === challenge.id
                ? 'bg-slate-950 border-emerald-500/60 shadow-lg shadow-emerald-950/30 ring-1 ring-emerald-500/30'
                : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded font-bold bg-slate-800 text-slate-300">
                  {challenge.category.replace('_', ' ')}
                </span>
                {challenge.isJoined ? (
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Joined
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-slate-400">
                    {challenge.totalParticipants.toLocaleString()} enrolled
                  </span>
                )}
              </div>

              <h3 className="text-sm font-bold text-white leading-snug">{challenge.title}</h3>
              <p className="text-[11px] text-slate-400 line-clamp-2">{challenge.description}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-1 text-[11px] text-amber-400 font-medium">
                <Award className="w-3.5 h-3.5" />
                <span>{challenge.rewardBadge}</span>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleJoin(challenge.id, challenge.title);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  challenge.isJoined
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow'
                }`}
              >
                {challenge.isJoined ? 'Leave' : 'Join Quest'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Selected Challenge Leaderboard & Details */}
      <div className="bg-slate-950/80 rounded-2xl border border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">{activeChallenge.title} — Leaderboard</h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Collective progress and participant streak rankings for this challenge.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {activeChallenge.isJoined && (
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase font-mono block">Your Progress</span>
                <span className="text-xs font-bold font-mono text-emerald-400">{activeChallenge.userProgressPct}% Complete</span>
              </div>
            )}
          </div>
        </div>

        {/* Participant Leaderboard Table */}
        <div className="space-y-2">
          {activeChallenge.participants.map((participant, index) => (
            <div
              key={participant.id}
              className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                participant.isCurrentUser
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-white'
                  : 'bg-slate-900/60 border-slate-800/80 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs font-mono shrink-0 ${
                    index === 0
                      ? 'bg-amber-500 text-slate-950'
                      : index === 1
                      ? 'bg-slate-300 text-slate-950'
                      : index === 2
                      ? 'bg-amber-700 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  #{index + 1}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-lg">{participant.avatar}</span>
                  <div>
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      {participant.name}
                      {participant.isCurrentUser && (
                        <span className="text-[9px] bg-emerald-500 text-slate-950 font-bold px-1.5 py-0.2 rounded">
                          YOU
                        </span>
                      )}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">Adherence: {participant.adherenceRate}%</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-xs font-bold font-mono text-amber-400">
                  <Flame className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{participant.streakDays} Days</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
