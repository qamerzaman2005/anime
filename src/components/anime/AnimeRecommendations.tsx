'use client';

import { useState, useEffect, useRef } from 'react';
import { AnimeCard } from '@/components/home/AnimeCard';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Anime } from '@/types';

interface AnimeRecommendationsProps {
  animeId: string;
  animeTitle: string;
  genres: string;
}

export default function AnimeRecommendations({ animeId, animeTitle, genres }: AnimeRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasGenreMatch, setHasGenreMatch] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!animeId) return;
    setLoading(true);

    fetch('/api/anime?limit=12&sort=rating')
      .then(r => r.json())
      .then((data: { data?: Anime[] }) => {
        const currentGenres = genres ? genres.split(',').map(g => g.trim().toLowerCase()).filter(Boolean) : [];

        // Filter out current anime
        const candidates = (data.data || []).filter((a: Anime) => a.id !== animeId);

        // Score each anime by genre overlap count
        const scored = candidates.map((a: Anime) => {
          const aGenres = a.genres ? a.genres.split(',').map(g => g.trim().toLowerCase()).filter(Boolean) : [];
          const matchCount = aGenres.filter(g => currentGenres.includes(g)).length;
          return { anime: a, matchCount };
        });

        // Sort: genre match desc, then rating desc
        scored.sort((a, b) => {
          if (b.matchCount !== a.matchCount) return b.matchCount - a.matchCount;
          return b.anime.rating - a.anime.rating;
        });

        // Check if any genre matches exist
        setHasGenreMatch(scored.some(s => s.matchCount > 0));

        // Take top 6
        setRecommendations(scored.slice(0, 6).map(s => s.anime));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [animeId, genres]);

  const scroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      const amount = scrollRef.current.clientWidth * 0.8;
      scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
    }
  };

  if (!loading && recommendations.length === 0) return null;

  const headerText = hasGenreMatch ? 'Because you watched' : 'You might also like';

  return (
    <section className="mt-8">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-5 px-1">
        <span
          className="shrink-0"
          style={{ filter: 'drop-shadow(0 0 6px rgba(139, 92, 246, 0.4))' }}
        >
          <Sparkles className="w-5 h-5 text-primary" />
        </span>
        <h2 className="text-lg md:text-xl font-bold flex items-center gap-2 flex-wrap">
          <span className="text-muted-foreground font-medium">{headerText}</span>
          {hasGenreMatch && (
            <span className="gradient-text max-w-[300px] sm:max-w-[500px] truncate">
              {animeTitle}
            </span>
          )}
        </h2>
        {/* Animated underline */}
        <motion.div
          className="h-0.5 rounded-full flex-1 min-w-[60px]"
          style={{ background: 'linear-gradient(90deg, var(--neon-purple), var(--neon-pink), transparent)' }}
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
        />
      </div>

      {/* Content */}
      <div className="relative group/rec">
        {/* Scroll arrows */}
        {!loading && recommendations.length > 0 && (
          <>
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 top-0 bottom-0 w-12 z-10 bg-gradient-to-r from-background to-transparent flex items-center justify-start pl-2 opacity-0 group-hover/rec:opacity-100 transition-opacity"
              aria-label="Scroll left"
            >
              <div className="w-8 h-8 rounded-full bg-surface-3/90 backdrop-blur-sm flex items-center justify-center hover:bg-primary/20 transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </div>
            </button>
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 top-0 bottom-0 w-12 z-10 bg-gradient-to-l from-background to-transparent flex items-center justify-end pr-2 opacity-0 group-hover/rec:opacity-100 transition-opacity"
              aria-label="Scroll right"
            >
              <div className="w-8 h-8 rounded-full bg-surface-3/90 backdrop-blur-sm flex items-center justify-center hover:bg-primary/20 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          </>
        )}

        {loading ? (
          <div className="flex gap-4 overflow-hidden">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="shrink-0 w-[160px] sm:w-[180px] rounded-lg overflow-hidden">
                <Skeleton className="aspect-[3/4] w-full" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-4 md:p-6">
            <div
              ref={scrollRef}
              className="flex gap-4 overflow-x-auto no-scrollbar pb-2"
            >
              <AnimatePresence>
                {recommendations.map((anime, i) => (
                  <motion.div
                    key={anime.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, duration: 0.35, ease: 'easeOut' }}
                    className="shrink-0 w-[160px] sm:w-[180px]"
                  >
                    <AnimeCard anime={anime} index={i} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}