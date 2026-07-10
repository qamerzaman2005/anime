'use client';

import { useAuth } from '@/store/auth';
import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { Eye, CheckCircle, BookmarkPlus, Heart, Pause, Trash2, ListPlus } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import type { WatchlistEntry, Anime } from '@/types';

const STATUS_COLORS: Record<string, { bar: string; bg: string; text: string; label: string; icon: typeof Eye }> = {
  watching:     { bar: 'from-violet-500 to-purple-600', bg: 'bg-violet-500/10', text: 'text-violet-400', label: 'Watching', icon: Eye },
  completed:    { bar: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-500/10', text: 'text-emerald-400', label: 'Completed', icon: CheckCircle },
  plan_to_watch:{ bar: 'from-amber-500 to-orange-600', bg: 'bg-amber-500/10', text: 'text-amber-400', label: 'Plan to Watch', icon: BookmarkPlus },
  favorites:    { bar: 'from-rose-500 to-pink-600', bg: 'bg-rose-500/10', text: 'text-rose-400', label: 'Favorites', icon: Heart },
  on_hold:      { bar: 'from-sky-500 to-cyan-600', bg: 'bg-sky-500/10', text: 'text-sky-400', label: 'On Hold', icon: Pause },
  dropped:      { bar: 'from-red-500 to-red-600', bg: 'bg-red-500/10', text: 'text-red-400', label: 'Dropped', icon: Trash2 },
};

const GENRE_PALETTE = [
  'bg-violet-500/15 text-violet-400 border-violet-500/30',
  'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  'bg-amber-500/15 text-amber-400 border-amber-500/30',
  'bg-rose-500/15 text-rose-400 border-rose-500/30',
  'bg-sky-500/15 text-sky-400 border-sky-500/30',
  'bg-pink-500/15 text-pink-400 border-pink-500/30',
  'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
  'bg-orange-500/15 text-orange-400 border-orange-500/30',
  'bg-teal-500/15 text-teal-400 border-teal-500/30',
  'bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/30',
  'bg-lime-500/15 text-lime-400 border-lime-500/30',
  'bg-red-500/15 text-red-400 border-red-500/30',
];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.4, ease: 'easeOut' },
  }),
};

export function WatchlistStats() {
  const { user, isAuthenticated } = useAuth();
  const [entries, setEntries] = useState<(WatchlistEntry & { anime?: Anime })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user) { setLoading(false); return; }
    fetch('/api/watchlist', { headers: { 'X-User-Id': user.id } })
      .then(r => r.json())
      .then(d => { setEntries(d || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [isAuthenticated, user]);

  // status breakdown
  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = { watching: 0, completed: 0, plan_to_watch: 0, favorites: 0, on_hold: 0, dropped: 0 };
    entries.forEach(e => { if (counts[e.status] !== undefined) counts[e.status]++; });
    return counts;
  }, [entries]);

  const total = Object.values(statusBreakdown).reduce((a, b) => a + b, 0);

  // genre distribution
  const genreDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    entries.forEach(e => {
      if (e.anime?.genres) {
        e.anime.genres.split(',').forEach(g => {
          const trimmed = g.trim();
          if (trimmed) map[trimmed] = (map[trimmed] || 0) + 1;
        });
      }
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([genre, count]) => ({ genre, count }));
  }, [entries]);

  const maxGenreCount = genreDistribution.length > 0 ? genreDistribution[0].count : 1;

  // summary cards
  const summaryCards = [
    { label: 'Total in List', value: total, icon: ListPlus, gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/20' },
    { label: 'Currently Watching', value: statusBreakdown.watching, icon: Eye, gradient: 'from-violet-500 to-fuchsia-600', shadow: 'shadow-violet-500/20' },
    { label: 'Completed', value: statusBreakdown.completed, icon: CheckCircle, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/20' },
    { label: 'Plan to Watch', value: statusBreakdown.plan_to_watch, icon: BookmarkPlus, gradient: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/20' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    );
  }

  if (total === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-4xl mb-3">📊</p>
        <p className="text-muted-foreground">Add anime to your watchlist to see statistics here</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {summaryCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              variants={fadeUp}
              viewport={{ once: true }}
              initial="hidden"
              whileInView="visible"
              custom={i}
              className={`glass-card p-4 relative overflow-hidden ${card.shadow} shadow-lg hover:scale-[1.02] transition-transform duration-300`}
            >
              <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${card.gradient} opacity-[0.06] rounded-bl-[40px]`} />
              <div className="flex items-start justify-between mb-2">
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold tracking-tight">{card.value}</p>
              <p className="text-xs text-muted-foreground font-medium mt-0.5">{card.label}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Status Breakdown */}
      <motion.div
        variants={fadeUp}
        viewport={{ once: true }}
        initial="hidden"
        whileInView="visible"
        custom={4}
        className="glass-card p-5 md:p-6"
      >
        <h3 className="text-base font-semibold mb-5">Status Breakdown</h3>
        <div className="space-y-4">
          {Object.entries(STATUS_COLORS).map(([status, cfg], i) => {
            const count = statusBreakdown[status];
            if (count === 0) return null;
            const pct = total > 0 ? (count / total) * 100 : 0;
            const Icon = cfg.icon;
            return (
              <motion.div
                key={status}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
                className="group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-3.5 h-3.5 ${cfg.text}`} />
                    <span className="text-sm font-medium">{cfg.label}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    <span className={`font-semibold ${cfg.text}`}>{count}</span>
                    <span className="ml-1 text-xs">({pct.toFixed(0)}%)</span>
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-3 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.08, duration: 0.6, ease: 'easeOut' }}
                    className={`h-full rounded-full bg-gradient-to-r ${cfg.bar}`}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Genre Distribution */}
      {genreDistribution.length > 0 && (
        <motion.div
          variants={fadeUp}
          viewport={{ once: true }}
          initial="hidden"
          whileInView="visible"
          custom={5}
          className="glass-card p-5 md:p-6"
        >
          <h3 className="text-base font-semibold mb-4">Genre Distribution</h3>
          <div className="flex flex-wrap gap-2">
            {genreDistribution.map((g, i) => {
              const ratio = g.count / maxGenreCount;
              const sizeClass = ratio > 0.75 ? 'px-4 py-2 text-sm' : ratio > 0.4 ? 'px-3 py-1.5 text-xs' : 'px-2.5 py-1 text-[11px]';
              const colorCls = GENRE_PALETTE[i % GENRE_PALETTE.length];
              return (
                <motion.span
                  key={g.genre}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04, duration: 0.3 }}
                  className={`inline-flex items-center gap-1.5 rounded-full font-medium border cursor-default transition-transform hover:scale-110 ${sizeClass} ${colorCls}`}
                  title={`${g.genre}: ${g.count} anime`}
                >
                  {g.genre}
                  <span className="opacity-70 font-semibold">{g.count}</span>
                </motion.span>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}