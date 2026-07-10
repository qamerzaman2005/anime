'use client';

import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { Play, Tv, Zap, Moon, Flame, Heart, MessageCircle, Compass, Trophy, Crown, Lock, CheckCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface UserStats {
  totalWatched: number;
  totalHours: number;
  totalAnime: number;
  completedAnime: number;
  watchlistCount: number;
  commentsCount: number;
  averageRating: number;
  daysActive: number;
}

interface Achievement {
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  check: (stats: UserStats) => boolean;
}

const ACHIEVEMENTS: Achievement[] = [
  { name: 'First Steps', description: 'Watch your first episode', icon: Play, color: 'emerald', gradientFrom: '#10b981', gradientTo: '#059669', check: (s) => s.totalWatched >= 1 },
  { name: 'Binge Watcher', description: 'Watch 10 episodes', icon: Tv, color: 'violet', gradientFrom: '#8b5cf6', gradientTo: '#7c3aed', check: (s) => s.totalWatched >= 10 },
  { name: 'Marathon Runner', description: 'Watch 50 episodes', icon: Zap, color: 'amber', gradientFrom: '#f59e0b', gradientTo: '#d97706', check: (s) => s.totalWatched >= 50 },
  { name: 'Night Owl', description: 'Stream for 5+ hours', icon: Moon, color: 'cyan', gradientFrom: '#06b6d4', gradientTo: '#0891b2', check: (s) => s.totalHours >= 5 },
  { name: 'Dedicated Fan', description: 'Stream for 24+ hours', icon: Flame, color: 'rose', gradientFrom: '#f43f5e', gradientTo: '#e11d48', check: (s) => s.totalHours >= 24 },
  { name: 'Collector', description: 'Add 5 anime to watchlist', icon: Heart, color: 'pink', gradientFrom: '#ec4899', gradientTo: '#db2777', check: (s) => s.watchlistCount >= 5 },
  { name: 'Critic', description: 'Write 5 comments', icon: MessageCircle, color: 'teal', gradientFrom: '#14b8a6', gradientTo: '#0d9488', check: (s) => s.commentsCount >= 5 },
  { name: 'Explorer', description: 'Be active for 7 days', icon: Compass, color: 'orange', gradientFrom: '#f97316', gradientTo: '#ea580c', check: (s) => s.daysActive >= 7 },
  { name: 'Completionist', description: 'Complete 3 anime', icon: Trophy, color: 'yellow', gradientFrom: '#eab308', gradientTo: '#ca8a04', check: (s) => s.completedAnime >= 3 },
  { name: 'Veteran', description: 'Watch 100 episodes', icon: Crown, color: 'purple', gradientFrom: '#a855f7', gradientTo: '#9333ea', check: (s) => s.totalWatched >= 100 },
];

const defaultStats: UserStats = {
  totalWatched: 0,
  totalHours: 0,
  totalAnime: 0,
  completedAnime: 0,
  watchlistCount: 0,
  commentsCount: 0,
  averageRating: 0,
  daysActive: 0,
};

interface AchievementsProps {
  stats: UserStats | null;
  statsLoading: boolean;
}

export function Achievements({ stats, statsLoading }: AchievementsProps) {
  if (statsLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.4 }}
        className="glass-card rounded-xl p-5 md:p-6 mb-6"
      >
        <div className="flex items-center justify-between mb-5">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-5 w-24" />
        </div>
        <Skeleton className="h-2.5 w-full rounded-full mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2.5">
              <Skeleton className="w-16 h-16 rounded-full" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  const resolvedStats = stats ?? defaultStats;
  const unlockedCount = ACHIEVEMENTS.filter((a) => a.check(resolvedStats)).length;
  const allUnlocked = unlockedCount === ACHIEVEMENTS.length;
  const progressPercent = (unlockedCount / ACHIEVEMENTS.length) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.4 }}
      className="glass-card rounded-xl p-5 md:p-6 mb-6"
    >
      {/* Summary bar */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          Achievements
        </h2>
        <span className="text-sm text-muted-foreground font-medium">
          {unlockedCount}/{ACHIEVEMENTS.length} Unlocked
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2.5 bg-surface-3 rounded-full overflow-hidden mb-6">
        <motion.div
          className="h-full rounded-full"
          style={{
            background: allUnlocked
              ? 'linear-gradient(90deg, #f59e0b, #ec4899, #8b5cf6, #06b6d4)'
              : 'linear-gradient(90deg, #8b5cf6, #ec4899)',
          }}
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ delay: 0.5, duration: 0.8, ease: 'easeOut' }}
        />
      </div>

      {/* Master Otaku celebration banner */}
      {allUnlocked && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.5, type: 'spring' }}
          className="relative rounded-xl p-5 mb-6 overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.2), rgba(6,182,212,0.15))',
            border: '1px solid rgba(139,92,246,0.3)',
          }}
        >
          <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none" />
          <div className="relative text-center">
            <span className="text-3xl mb-2 block">🏆</span>
            <h3
              className="text-2xl font-extrabold tracking-tight"
              style={{
                background: 'linear-gradient(135deg, #f59e0b, #ec4899, #8b5cf6, #06b6d4, #f59e0b)',
                backgroundSize: '200% 200%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                animation: 'achievement-gradient-shift 3s ease infinite',
              }}
            >
              Master Otaku
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              You&apos;ve unlocked all achievements. True dedication!
            </p>
          </div>
        </motion.div>
      )}

      {/* Achievement grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {ACHIEVEMENTS.map((achievement, i) => {
          const unlocked = achievement.check(resolvedStats);
          const Icon = achievement.icon;

          return (
            <motion.div
              key={achievement.name}
              initial={{ opacity: 0, y: 15, scale: 0.9 }}
              animate={{ opacity: unlocked ? 1 : 0.4, y: 0, scale: 1 }}
              transition={{ delay: 0.4 + i * 0.06, duration: 0.4, ease: 'easeOut' }}
              className="group relative flex flex-col items-center gap-2.5 p-3 rounded-xl transition-all duration-300 hover:scale-105 cursor-default"
              title={unlocked ? `${achievement.name} — Unlocked!` : `${achievement.name} — ${achievement.description}`}
            >
              {/* Shimmer overlay for unlocked */}
              {unlocked && (
                <div className="absolute inset-0 rounded-xl achievement-shimmer pointer-events-none" />
              )}

              {/* Icon container */}
              <div
                className="relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300"
                style={{
                  background: unlocked
                    ? `linear-gradient(135deg, ${achievement.gradientFrom}, ${achievement.gradientTo})`
                    : 'linear-gradient(135deg, #374151, #1f2937)',
                  boxShadow: unlocked
                    ? `0 0 20px ${achievement.gradientFrom}33, 0 0 40px ${achievement.gradientFrom}1a`
                    : 'none',
                  filter: unlocked ? 'none' : 'grayscale(100%)',
                }}
              >
                <Icon className="w-7 h-7 text-white" />

                {/* Checkmark badge */}
                {unlocked && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.6 + i * 0.06, type: 'spring', stiffness: 300, damping: 20 }}
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center border-2 border-background"
                  >
                    <CheckCircle className="w-4 h-4 text-white" />
                  </motion.div>
                )}

                {/* Lock overlay */}
                {!unlocked && (
                  <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Text */}
              <div className="text-center">
                <p
                  className="text-xs font-bold leading-tight"
                  style={{ color: unlocked ? achievement.gradientFrom : undefined }}
                >
                  {achievement.name}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  {achievement.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}