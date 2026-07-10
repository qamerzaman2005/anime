'use client';

import { useState } from 'react';
import { useRouter } from '@/store/router';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Play, Star, Clock, CheckCircle, Eye, Calendar, Tv } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Anime } from '@/types';

interface AnimeCardProps {
  anime: Anime;
  index?: number;
  variant?: 'default' | 'compact';
}

export function AnimeCard({ anime, index = 0, variant = 'default' }: AnimeCardProps) {
  const { navigate } = useRouter();
  const [imgError, setImgError] = useState(false);
  const genres = anime.genres ? anime.genres.split(',').slice(0, 2) : [];
  const progress = anime._watchProgress || 0;

  const hasPulsableBadge = anime.status === 'Airing' || anime.status === 'Upcoming';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="anime-card hover-lift hover-glow group cursor-pointer rounded-lg overflow-hidden bg-card border border-border/50"
      onClick={() => navigate({ page: 'anime', id: anime.id })}
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        {anime.posterUrl && !imgError ? (
          <img
            src={anime.posterUrl}
            alt={anime.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-surface-3 flex items-center justify-center">
            <span className="text-4xl opacity-20">🎬</span>
          </div>
        )}

        {/* Gradient overlay at bottom for better text readability on hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        {/* Hover info overlay */}
        <div className="anime-card-overlay absolute inset-0 opacity-0 transition-opacity duration-300">
          {/* Play button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center anime-card-play scale-75 opacity-0 transition-all duration-300 shadow-lg shadow-primary/30 backdrop-blur-sm">
              <Play className="w-6 h-6 text-white fill-white ml-1" />
            </div>
          </div>

          {/* Bottom info panel on hover */}
          <div className="absolute bottom-0 left-0 right-0 p-3 pt-10 bg-gradient-to-t from-black/95 via-black/60 to-transparent">
            <p className="text-xs text-white/80 line-clamp-2 leading-relaxed mb-2">
              {anime.synopsis}
            </p>
            <div className="flex items-center gap-3 text-[10px] text-white/60">
              <span className="flex items-center gap-0.5"><Tv className="w-3 h-3" />{anime.type}</span>
              <span className="flex items-center gap-0.5"><Calendar className="w-3 h-3" />{anime.year}</span>
              <span className="flex items-center gap-0.5"><Eye className="w-3 h-3" />{anime.views > 1000 ? `${(anime.views / 1000).toFixed(1)}k` : anime.views}</span>
            </div>
          </div>
        </div>

        {/* Top badges */}
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-2">
          {anime.rating > 0 && (
            <Badge className="bg-black/70 backdrop-blur-sm text-yellow-400 border-0 gap-1 text-xs font-semibold">
              <Star className="w-3 h-3 fill-yellow-400" /> {anime.rating.toFixed(1)}
            </Badge>
          )}
          <Badge variant="secondary" className="bg-black/70 backdrop-blur-sm border-0 text-[10px] shrink-0 font-medium">
            {anime.type}
          </Badge>
        </div>

        {/* Status badge - pulse-soft for AIRING */}
        {anime.status === 'Airing' && (
          <Badge className="absolute top-10 left-2 bg-green-500/90 text-white border-0 text-[10px] px-2 pulse-soft font-medium">
            AIRING
          </Badge>
        )}

        {/* Upcoming badge - also pulse-soft */}
        {anime.status === 'Upcoming' && (
          <Badge className="absolute top-10 left-2 bg-cyan-500/90 text-white border-0 text-[10px] px-2 pulse-soft font-medium">
            UPCOMING
          </Badge>
        )}

        {/* NEW badge for recently added */}
        {anime.trending && anime.status !== 'Airing' && anime.status !== 'Upcoming' && (
          <Badge className="absolute top-10 left-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white border-0 text-[10px] px-2 pulse-soft font-bold shadow-lg shadow-pink-500/30">
            NEW
          </Badge>
        )}

        {/* Watch progress */}
        {progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 watch-progress h-1 z-10">
            <div className="watch-progress-bar" style={{ width: `${Math.min(progress, 100)}%` }} />
          </div>
        )}

        {/* Completed indicator */}
        {anime._watchStatus === 'completed' && (
          <div className="absolute bottom-2 right-2 z-10">
            <CheckCircle className="w-5 h-5 text-green-400 drop-shadow-lg" />
          </div>
        )}
      </div>

      <div className="p-2.5">
        <h3 className="text-sm font-medium truncate group-hover:text-primary transition-colors leading-tight">{anime.title}</h3>
        <div className="flex items-center gap-2 mt-1.5">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span>{anime.episodesCount} ep</span>
          </div>
          {genres.length > 0 && (
            <span className="text-xs text-muted-foreground truncate">· {genres[0]}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function AnimeCardSkeleton() {
  return (
    <div className="rounded-lg overflow-hidden bg-card border border-border/50">
      <Skeleton className="aspect-[3/4] w-full rounded-none" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}
