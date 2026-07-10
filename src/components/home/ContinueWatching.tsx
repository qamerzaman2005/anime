'use client';

import { useState, useEffect } from 'react';
import { useRouter } from '@/store/router';
import { useAuth } from '@/store/auth';
import { AnimeRow } from './AnimeRow';
import { Button } from '@/components/ui/button';
import { Play, LogIn, Building2 } from 'lucide-react';
import { motion } from 'framer-motion';
import type { WatchHistoryEntry } from '@/types';

export default function ContinueWatching() {
  const { navigate } = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [entries, setEntries] = useState<WatchHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user) { setLoading(false); return; }
    fetch('/api/history', { headers: { 'X-User-Id': user.id } })
      .then(r => r.json()).then(d => { setEntries(d || []); setLoading(false); }).catch(() => setLoading(false));
  }, [isAuthenticated, user]);

  if (!isAuthenticated) {
    return (
      <section>
        <div className="flex items-center justify-between mb-4 px-1">
          <h2 className="text-xl font-bold">Continue Watching</h2>
        </div>
        <div className="glass-card p-6 text-center">
          <p className="text-muted-foreground mb-3">Sign in to track your watch progress</p>
          <Button onClick={() => navigate({ page: 'login' })} className="gap-2">
            <LogIn className="w-4 h-4" /> Sign In
          </Button>
        </div>
      </section>
    );
  }

  const inProgress = entries.filter(e => !e.completed && e.episode?.anime);

  if (inProgress.length === 0 && !loading) return null;

  return (
    <AnimeRow title="Continue Watching" icon={<Play className="w-5 h-5 text-primary" />} isLoading={loading} onSeeAll={() => navigate({ page: 'history' })}>
      {inProgress.map((entry, idx) => {
        const anime = entry.episode?.anime;
        const episode = entry.episode;
        if (!anime || !episode) return null;

        const progressPercent = episode.duration > 0 ? Math.min((entry.progress / episode.duration) * 100, 100) : 0;
        const remainingSeconds = Math.max(0, episode.duration - entry.progress);
        const minutesLeft = Math.ceil(remainingSeconds / 60);
        const episodeNumber = episode.episodeNumber;

        return (
          <div key={entry.id} className="w-[260px] sm:w-[290px] shrink-0">
            <ContinueWatchingCard
              posterUrl={anime.posterUrl}
              title={anime.title}
              episodeNumber={episodeNumber}
              studio={anime.studio}
              progressPercent={progressPercent}
              minutesLeft={minutesLeft}
              index={idx}
              onClick={() => navigate({ page: 'watch', id: anime.id, episodeNumber: String(episodeNumber) })}
            />
          </div>
        );
      })}
    </AnimeRow>
  );
}

interface ContinueWatchingCardProps {
  posterUrl: string;
  title: string;
  episodeNumber: number;
  studio: string;
  progressPercent: number;
  minutesLeft: number;
  index: number;
  onClick: () => void;
}

function ContinueWatchingCard({
  posterUrl,
  title,
  episodeNumber,
  studio,
  progressPercent,
  minutesLeft,
  index,
  onClick,
}: ContinueWatchingCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: 'easeOut' }}
      className="hover-lift hover-glow cursor-pointer rounded-lg overflow-hidden bg-card border border-border/50 group"
      onClick={onClick}
    >
      {/* Thumbnail area */}
      <div className="relative aspect-video overflow-hidden">
        {posterUrl && !imgError ? (
          <img
            src={posterUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-surface-3 flex items-center justify-center">
            <span className="text-3xl opacity-20">🎬</span>
          </div>
        )}

        {/* Gradient overlay at bottom for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        {/* Play overlay button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-300 shadow-lg shadow-primary/30 backdrop-blur-sm">
            <Play className="w-5 h-5 text-white fill-white ml-0.5" />
          </div>
        </div>

        {/* Episode badge top-left */}
        <div className="absolute top-2 left-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-black/70 backdrop-blur-sm text-white/90 border border-white/10">
            EP {episodeNumber}
          </span>
        </div>

        {/* Minutes left top-right */}
        <div className="absolute top-2 right-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-black/70 backdrop-blur-sm text-muted-foreground border border-white/10">
            {minutesLeft} min left
          </span>
        </div>

        {/* Progress bar at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/40 z-10">
          <div
            className="h-full rounded-r-full transition-all duration-500 ease-out"
            style={{
              width: `${progressPercent}%`,
              background: 'linear-gradient(90deg, var(--neon-purple), var(--neon-pink))',
              boxShadow: progressPercent > 0 ? '0 0 8px rgba(139, 92, 246, 0.5)' : 'none',
            }}
          />
        </div>
      </div>

      {/* Info area */}
      <div className="p-3">
        <h3 className="text-sm font-medium truncate group-hover:text-primary transition-colors leading-tight">
          {title}
        </h3>
        <div className="flex items-center gap-2 mt-1.5">
          {studio && (
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <Building2 className="w-3 h-3 shrink-0" />
              <span className="truncate max-w-[100px]">{studio}</span>
            </span>
          )}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex-1 h-1 rounded-full bg-surface-3 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${progressPercent}%`,
                background: 'var(--gradient-primary)',
              }}
            />
          </div>
          <span className="text-[10px] text-muted-foreground font-medium tabular-nums">{Math.round(progressPercent)}%</span>
        </div>
      </div>
    </motion.div>
  );
}
