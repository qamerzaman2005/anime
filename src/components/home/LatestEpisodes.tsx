'use client';

import { useState, useEffect } from 'react';
import { useRouter } from '@/store/router';
import { Skeleton } from '@/components/ui/skeleton';
import { Play, Clock, Tv, ArrowRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

interface EpisodeWithAnime {
  id: string;
  animeId: string;
  episodeNumber: number;
  title: string;
  thumbnailUrl: string;
  duration: number;
  airedDate: string;
  createdAt: string;
  anime: {
    id: string;
    title: string;
    posterUrl: string;
    type: string;
    status: string;
    rating: number;
  };
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const date = new Date(dateStr).getTime();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  const weeks = Math.floor(days / 7);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  if (weeks < 4) return `${weeks}w ago`;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '24m';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

export default function LatestEpisodes() {
  const { navigate } = useRouter();
  const [episodes, setEpisodes] = useState<EpisodeWithAnime[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/episodes?limit=12&status=Airing')
      .then(r => r.json())
      .then(d => { setEpisodes(d.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handlePlay = (ep: EpisodeWithAnime) => {
    navigate({ page: 'watch', id: ep.animeId, episodeNumber: String(ep.episodeNumber) });
  };

  const handleAnimeClick = (animeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigate({ page: 'anime', id: animeId });
  };

  return (
    <section className="relative">
      {/* Subtle gradient background strip behind header */}
      <div
        className="absolute inset-x-0 top-0 h-14 -z-10 rounded-lg opacity-40"
        style={{ background: 'linear-gradient(90deg, rgba(34, 197, 94, 0.05) 0%, transparent 50%, rgba(34, 197, 94, 0.03) 100%)' }}
      />

      {/* Section Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <div className="w-1 h-6 rounded-full bg-gradient-to-b from-emerald-500 to-teal-500" />
          <span style={{ filter: 'drop-shadow(0 0 6px rgba(34, 197, 94, 0.4))' }}>
            <Clock className="w-5 h-5 text-emerald-400" />
          </span>
          <div className="relative">
            <h2 className="text-xl font-bold">Ongoing Episodes</h2>
            <motion.div
              className="absolute -bottom-1 left-0 h-0.5 rounded-full"
              style={{ background: 'linear-gradient(90deg, #10b981, #14b8a6, transparent)' }}
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
            />
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-emerald-400 gap-0"
          onClick={() => navigate({ page: 'episodes' })}
        >
          All
          <ArrowRight className="w-3.5 h-3.5 ml-0" />
        </Button>
      </div>

      {/* Grid of episodes - Portrait cards */}
      {loading ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="rounded-lg overflow-hidden bg-card border border-border/50">
              <Skeleton className="aspect-[3/4] w-full" />
              <div className="p-2.5 space-y-2"><Skeleton className="h-3.5 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
            </div>
          ))}
        </div>
      ) : episodes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <Tv className="w-10 h-10 mb-3 opacity-30" />
          <p className="text-sm">No episodes available yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 sm:gap-4">
          {episodes.map((ep, i) => (
            <EpisodeCard
              key={ep.id}
              episode={ep}
              index={i}
              onPlay={handlePlay}
              onAnimeClick={handleAnimeClick}
            />
          ))}
        </div>
      )}
    </section>
  );
}

/* ================================================================
   PORTRAIT EPISODE CARD
   ================================================================ */
function EpisodeCard({
  episode,
  index,
  onPlay,
  onAnimeClick,
}: {
  episode: EpisodeWithAnime;
  index: number;
  onPlay: (ep: EpisodeWithAnime) => void;
  onAnimeClick: (animeId: string, e: React.MouseEvent) => void;
}) {
  const [imgError, setImgError] = useState(false);
  const thumbnail = episode.thumbnailUrl || episode.anime.posterUrl || '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className="group cursor-pointer rounded-lg overflow-hidden bg-card border border-border/50 hover:border-emerald-500/30 transition-all hover:shadow-lg hover:shadow-emerald-500/5"
      onClick={() => onPlay(episode)}
    >
      {/* Portrait Thumbnail - 3:4 ratio */}
      <div className="relative aspect-[3/4] overflow-hidden">
        {thumbnail && !imgError ? (
          <img
            src={thumbnail}
            alt={`${episode.anime.title} Ep ${episode.episodeNumber}`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-surface-3 flex items-center justify-center">
            <span className="text-4xl opacity-20">🎬</span>
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        {/* Hover info overlay */}
        <div className="absolute inset-0 opacity-0 transition-opacity duration-300">
          {/* Play button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/90 flex items-center justify-center scale-75 group-hover:scale-100 transition-transform duration-300 shadow-lg shadow-emerald-500/30 backdrop-blur-sm">
              <Play className="w-5 h-5 text-white fill-white ml-0.5" />
            </div>
          </div>

          {/* Bottom info on hover */}
          <div className="absolute bottom-0 left-0 right-0 p-3 pt-10 bg-gradient-to-t from-black/95 via-black/60 to-transparent">
            <p className="text-xs text-white/80 line-clamp-2 leading-relaxed mb-1.5">
              {episode.title || `Episode ${episode.episodeNumber}`}
            </p>
            <div className="flex items-center gap-2 text-[10px] text-white/60">
              <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" />{formatDuration(episode.duration)}</span>
              <span>·</span>
              <span>{timeAgo(episode.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Top badges */}
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-1">
          <div className="px-1.5 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
            EP {episode.episodeNumber}
          </div>
          {episode.anime.rating > 0 && (
            <Badge className="bg-black/70 backdrop-blur-sm text-yellow-400 border-0 gap-1 text-[10px] font-semibold px-1.5 py-0">
              <Star className="w-2.5 h-2.5 fill-yellow-400" />
              {episode.anime.rating.toFixed(1)}
            </Badge>
          )}
        </div>

        {/* Airing badge */}
        {episode.anime.status === 'Airing' && (
          <Badge className="absolute top-8 left-2 bg-green-500/90 text-white border-0 text-[9px] px-1.5 py-0 pulse-soft font-medium">
            AIRING
          </Badge>
        )}
      </div>

      {/* Info */}
      <div className="p-2.5">
        <h3
          className="text-sm font-medium truncate group-hover:text-emerald-400 transition-colors leading-tight"
          onClick={(e) => onAnimeClick(episode.anime.id, e)}
        >
          {episode.anime.title}
        </h3>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-xs text-muted-foreground truncate">
            {episode.title || `Episode ${episode.episodeNumber}`}
          </span>
          <span className="text-[10px] text-muted-foreground/50 shrink-0">
            {timeAgo(episode.createdAt)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}