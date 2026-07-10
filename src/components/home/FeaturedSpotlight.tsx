'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from '@/store/router';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Star, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Anime } from '@/types';

export default function FeaturedSpotlight() {
  const { navigate } = useRouter();
  const [anime, setAnime] = useState<Anime[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/anime?season=Fall&year=2023&limit=3&sort=rating')
      .then((r) => r.json())
      .then((d) => {
        setAnime(d.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Auto-cycle featured card every 8 seconds
  const cycleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % anime.length);
  }, [anime.length]);

  useEffect(() => {
    if (anime.length <= 1) return;
    const timer = setInterval(cycleNext, 8000);
    return () => clearInterval(timer);
  }, [anime.length, cycleNext]);

  // Reset index when anime changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [anime]);

  if (loading) {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="h-6 w-40 shimmer rounded-md" />
          <div className="h-8 w-20 shimmer rounded-md" />
        </div>
        <div className="flex flex-col lg:flex-row gap-4 h-[360px]">
          <div className="lg:w-[60%] h-full shimmer rounded-lg" />
          <div className="lg:w-[40%] flex flex-col gap-4">
            <div className="flex-1 shimmer rounded-lg" />
            <div className="flex-1 shimmer rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (anime.length === 0) return null;

  const featured = anime[currentIndex];
  const featuredGenres = featured.genres ? featured.genres.split(',') : [];
  const sideAnime = anime.filter((_, i) => i !== currentIndex);

  return (
    <section>
      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <div className="relative">
          <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
            <span>🔥</span>
            <span className="gradient-text-secondary">Season Spotlight</span>
          </h2>
          <div className="absolute -bottom-1 left-0 h-0.5 w-full spotlight-underline" />
        </div>
        <button
          onClick={() => navigate({ page: 'browse', season: 'Fall', year: '2023' })}
          className="text-sm text-muted-foreground hover:text-neon-purple transition-colors flex items-center gap-1 group"
        >
          See All
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Content */}
      <div className="glass-card overflow-hidden">
        {/* Desktop: side-by-side | Mobile: stacked */}
        <div className="flex flex-col lg:flex-row" style={{ maxHeight: 400 }}>
          {/* Large Featured Card */}
          <div className="lg:w-[60%] h-[240px] sm:h-[280px] lg:h-full relative cursor-pointer group overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={featured.id}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
              >
                {featured.bannerUrl ? (
                  <img
                    src={featured.bannerUrl}
                    alt={featured.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-neon-purple/20 to-neon-pink/20" />
                )}
                {/* Dark gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              </motion.div>
            </AnimatePresence>

            {/* Content overlay */}
            <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-5">
              {/* Featured badge */}
              <div className="mb-3">
                <span className="featured-badge px-3 py-1 rounded-full text-xs font-semibold text-white">
                  ✦ Featured
                </span>
              </div>

              {/* Title */}
              <AnimatePresence mode="wait">
                <motion.h3
                  key={`title-${featured.id}`}
                  className="text-xl sm:text-2xl font-bold text-white mb-2 leading-tight"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                >
                  {featured.title}
                </motion.h3>
              </AnimatePresence>

              {/* Genres */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {featuredGenres.slice(0, 3).map((g) => (
                  <span
                    key={g}
                    className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/10 text-white/80 border border-white/10"
                  >
                    {g.trim()}
                  </span>
                ))}
              </div>

              {/* Meta + Watch button */}
              <div className="flex items-center gap-3">
                {featured.rating > 0 && (
                  <div className="flex items-center gap-1 text-yellow-400 text-sm">
                    <Star className="w-3.5 h-3.5 fill-yellow-400" />
                    <span className="font-semibold">{featured.rating.toFixed(1)}</span>
                  </div>
                )}
                <span className="text-xs text-white/50">
                  {featured.episodesCount} Episodes
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate({ page: 'watch', id: featured.id, episodeNumber: '1' });
                  }}
                  className="ml-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-neon-purple to-neon-pink text-white text-xs font-semibold btn-gradient hover-glow transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  Watch Now
                </button>
              </div>
            </div>
          </div>

          {/* Side Cards (stacked) */}
          <div className="lg:w-[40%] flex flex-col lg:divide-y divide-border/30">
            {sideAnime.length === 0 && anime.length >= 2 && (
              // When only 1 side anime, show it full height
              <SideCard
                anime={anime[(currentIndex + 1) % anime.length]}
                navigate={navigate}
                className="h-full"
              />
            )}
            {sideAnime.map((a) => (
              <SideCard
                key={a.id}
                anime={a}
                navigate={navigate}
                className="flex-1"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SideCard({
  anime: a,
  navigate,
  className = '',
}: {
  anime: Anime;
  navigate: (p: { page: string; id: string; episodeNumber?: string }) => void;
  className?: string;
}) {
  const genres = a.genres ? a.genres.split(',') : [];

  return (
    <motion.div
      className={`flex gap-3 p-3 hover:bg-white/[0.03] transition-colors cursor-pointer group ${className}`}
      onClick={() => navigate({ page: 'anime', id: a.id })}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.2 }}
    >
      {/* Poster */}
      <div className="w-16 sm:w-20 h-full min-h-[70px] sm:min-h-[80px] rounded-lg overflow-hidden shrink-0 bg-surface-2 relative group-hover:shadow-lg group-hover:shadow-neon-purple/10 transition-shadow">
        {a.posterUrl ? (
          <img
            src={a.posterUrl}
            alt={a.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-neon-purple/10 to-neon-pink/10" />
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col justify-center min-w-0 py-0.5">
        <h4 className="text-sm font-semibold text-foreground truncate group-hover:text-neon-purple transition-colors">
          {a.title}
        </h4>
        <div className="flex items-center gap-2 mt-1">
          <Badge
            variant="outline"
            className="border-neon-purple/30 text-neon-purple text-[10px] px-1.5 py-0 font-medium"
          >
            {a.type}
          </Badge>
          {a.rating > 0 && (
            <span className="flex items-center gap-0.5 text-xs text-yellow-400">
              <Star className="w-3 h-3 fill-yellow-400" />
              {a.rating.toFixed(1)}
            </span>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground mt-1">
          {a.episodesCount} Episodes
        </p>
        {/* Genres row */}
        <div className="flex gap-1 mt-1 overflow-hidden">
          {genres.slice(0, 2).map((g) => (
            <span
              key={g}
              className="text-[9px] text-muted-foreground/70 px-1.5 py-0.5 rounded bg-white/[0.04] shrink-0"
            >
              {g.trim()}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}