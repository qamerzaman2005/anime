'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from '@/store/router';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Star, Clock, Eye, TrendingUp, Trophy, Medal, Crown, Flame } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import type { Anime } from '@/types';

function useAnimeFetch(params: string) {
  const [anime, setAnime] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    fetch(`/api/anime?${params}`)
      .then(r => r.json()).then(d => { setAnime(d.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, [params]);
  return { anime, loading };
}

const RANK_STYLES: Record<number, { bg: string; border: string; icon: React.ReactNode; glow: string }> = {
  1: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/40', icon: <Crown className="w-6 h-6 text-yellow-400" />, glow: 'shadow-yellow-500/20' },
  2: { bg: 'bg-slate-400/10', border: 'border-slate-400/30', icon: <Medal className="w-6 h-6 text-slate-300" />, glow: 'shadow-slate-400/15' },
  3: { bg: 'bg-amber-700/10', border: 'border-amber-700/30', icon: <Medal className="w-6 h-6 text-amber-600" />, glow: 'shadow-amber-700/15' },
};

const TABS = [
  { key: 'rating', label: 'Top Rated', icon: <Star className="w-4 h-4" />, params: 'limit=10&sort=rating' },
  { key: 'views', label: 'Most Viewed', icon: <Eye className="w-4 h-4" />, params: 'limit=10&sort=views' },
  { key: 'trending', label: 'Trending', icon: <TrendingUp className="w-4 h-4" />, params: 'trending=true&limit=10&sort=views' },
  { key: 'newest', label: 'Newest', icon: <Flame className="w-4 h-4" />, params: 'limit=10&sort=updatedAt' },
];

export default function LeaderboardPage() {
  const { navigate } = useRouter();
  const [activeTab, setActiveTab] = useState('rating');
  const { anime, loading } = useAnimeFetch(TABS[0].params);
  const [data, setData] = useState<Anime[]>([]);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const switchTab = useCallback((key: string) => {
    const tab = TABS.find(t => t.key === key);
    if (!tab) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveTab(key);
      fetch(`/api/anime?${tab.params}`)
        .then(r => r.json()).then(d => { setData(d.data || []); setIsTransitioning(false); }).catch(() => setIsTransitioning(false));
    }, 200);
  }, []);

  useEffect(() => { if (!loading) setData(anime); }, [anime, loading]);

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-[1000px] mx-auto px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 mb-2">
            <Trophy className="w-8 h-8 text-yellow-400" />
            <h1 className="text-3xl md:text-4xl font-bold gradient-text">Top 10 Leaderboard</h1>
          </div>
          <p className="text-muted-foreground">Discover the best anime ranked by the community</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex justify-center mb-8">
          <div className="glass-card inline-flex p-1 gap-1">
            {TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => switchTab(tab.key)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.key
                    ? 'bg-gradient-to-r from-primary to-pink-500 text-white shadow-lg shadow-primary/25'
                    : 'text-muted-foreground hover:text-foreground hover:bg-surface-3'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Rankings */}
        <div className="space-y-3">
          <AnimatePresence mode="wait">
            {!isTransitioning && data.map((a, i) => {
              const rank = i + 1;
              const style = RANK_STYLES[rank];
              const genres = a.genres ? a.genres.split(',').slice(0, 3) : [];

              return (
                <motion.div
                  key={`${activeTab}-${a.id}`}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 30 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                  onClick={() => navigate({ page: 'anime', id: a.id })}
                  className={`glass-card glass-card-hover flex items-center gap-4 p-4 cursor-pointer ${style ? `${style.bg} ${style.border}` : 'border-border/50'}`}
                  style={style ? { boxShadow: `0 0 20px ${style.glow}` } : undefined}
                >
                  {/* Rank */}
                  <div className="w-12 h-12 flex items-center justify-center shrink-0">
                    {style ? (
                      <div className="animate-pulse-subtle">{style.icon}</div>
                    ) : (
                      <span className="text-2xl font-bold text-muted-foreground/40">#{rank}</span>
                    )}
                  </div>

                  {/* Poster */}
                  <div className="w-14 h-18 rounded-lg overflow-hidden shrink-0 border border-border/30">
                    {a.posterUrl ? (
                      <img src={a.posterUrl} alt={a.title} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full aspect-[3/4] bg-surface-3 flex items-center justify-center text-lg">🎬</div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm md:text-base truncate group-hover:text-primary transition-colors">{a.title}</h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      {genres.map(g => (
                        <span key={g} className="genre-tag text-[10px] px-2 py-0.5 rounded-full">{g}</span>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />{a.rating.toFixed(1)}</span>
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{a.views.toLocaleString()}</span>
                      <span>{a.type}</span>
                      <span>{a.episodesCount} ep</span>
                      <span>{a.studio}</span>
                    </div>
                  </div>

                  {/* Score bar */}
                  <div className="hidden sm:flex flex-col items-end gap-1 shrink-0 w-24">
                    <div className="text-lg font-bold text-yellow-400">{a.rating.toFixed(1)}</div>
                    <div className="w-full h-1.5 rounded-full bg-surface-3 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary to-pink-500" style={{ width: `${(a.rating / 10) * 100}%` }} />
                    </div>
                  </div>

                  {/* Play button */}
                  <button className="shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors opacity-0 group-hover:opacity-100">
                    <Play className="w-4 h-4 text-primary fill-primary ml-0.5" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {loading && !isTransitioning && (
            <div className="space-y-3">
              {[...Array(10)].map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          )}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-10 text-center"
        >
          <Button variant="outline" className="gap-2" onClick={() => navigate({ page: 'browse' })}>
            <Flame className="w-4 h-4" /> Browse All Anime
          </Button>
        </motion.div>
      </div>
    </div>
  );
}