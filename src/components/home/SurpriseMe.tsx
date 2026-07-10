'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from '@/store/router';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Dice5, Sparkles, Play, Plus, Star } from 'lucide-react';
import type { Anime } from '@/types';

export default function SurpriseMe() {
  const { navigate } = useRouter();
  const [anime, setAnime] = useState<Anime | null>(null);
  const [loading, setLoading] = useState(false);
  const [isRolling, setIsRolling] = useState(false);

  const fetchRandom = useCallback(async () => {
    setLoading(true);
    setIsRolling(true);
    try {
      const res = await fetch('/api/anime?limit=50&sort=rating');
      const data = await res.json();
      const list = data.data || [];
      if (list.length > 0) {
        const random = list[Math.floor(Math.random() * list.length)];
        setAnime(random);
      }
    } catch {}
    setTimeout(() => {
      setIsRolling(false);
      setLoading(false);
    }, 600);
  }, []);

  useEffect(() => { fetchRandom(); }, [fetchRandom]);

  const genres = anime?.genres ? anime.genres.split(',').slice(0, 3) : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative"
    >
      {/* Glassmorphism border effect wrapper */}
      <div className="absolute -inset-[1px] rounded-xl bg-gradient-to-br from-neon-purple/40 via-neon-pink/30 to-neon-cyan/20 opacity-60 blur-[1px]" />

      <div className="relative glass-card p-6 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-primary/10 to-transparent rounded-bl-full" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-pink-500/10 to-transparent rounded-tr-full" />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-pink-500 flex items-center justify-center">
                {/* Floating dice icon animation */}
                <Dice5 className="w-4 h-4 text-white float-animation" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Surprise Me!</h3>
                <p className="text-xs text-muted-foreground">Discover something new</p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={fetchRandom}
              disabled={isRolling}
              className="gap-1.5 bg-gradient-to-r from-primary to-pink-500 text-white hover:from-primary/90 hover:to-pink-500/90 text-xs"
            >
              {isRolling ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }}
                >
                  <Dice5 className="w-3.5 h-3.5" />
                </motion.div>
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {isRolling ? 'Finding...' : 'Random'}
            </Button>
          </div>

          <AnimatePresence mode="wait">
            {anime && !loading && (
              <motion.div
                key={anime.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {/* Result card with gradient border and hover-lift */}
                <div className="relative group/result">
                  {/* Gradient border wrapper */}
                  <div className="absolute -inset-[1px] rounded-lg bg-gradient-to-br from-neon-purple/50 via-neon-pink/30 to-transparent opacity-0 group-hover/result:opacity-100 transition-opacity duration-300" />

                  <div className="relative bg-card/80 backdrop-blur-sm rounded-lg p-3.5 border border-border/50 hover-lift transition-all duration-300">
                    {/* Anime info row */}
                    <div className="flex gap-3.5">
                      <div
                        className="w-[72px] h-[96px] rounded-lg overflow-hidden shrink-0 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate({ page: 'anime', id: anime.id });
                        }}
                      >
                        {anime.posterUrl ? (
                          <img
                            src={anime.posterUrl}
                            alt={anime.title}
                            className="w-full h-full object-cover group-hover/result:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-surface-3 flex items-center justify-center text-xl">🎬</div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4
                          className="font-semibold text-sm truncate cursor-pointer group-hover/result:text-primary transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate({ page: 'anime', id: anime.id });
                          }}
                        >
                          {anime.title}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">{anime.synopsis}</p>

                        {/* Rating and info */}
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                            <span className="text-yellow-400 font-medium">{anime.rating.toFixed(1)}</span>
                          </span>
                          <span>{anime.type}</span>
                          <span>{anime.episodesCount} ep</span>
                        </div>

                        {/* Genre tags */}
                        {genres.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {genres.map((g) => (
                              <span
                                key={g}
                                className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium genre-tag"
                              >
                                {g.trim()}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/30">
                      <Button
                        size="sm"
                        className="flex-1 gap-1.5 bg-gradient-to-r from-primary to-pink-500 text-white hover:from-primary/90 hover:to-pink-500/90 text-xs h-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate({ page: 'watch', id: anime.id, episodeNumber: '1' });
                        }}
                      >
                        <Play className="w-3 h-3 fill-white" />
                        Start Watching
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 text-xs h-8 border-border/50 hover:border-primary/50 hover:bg-primary/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate({ page: 'anime', id: anime.id });
                        }}
                      >
                        <Plus className="w-3 h-3" />
                        Watchlist
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center py-4"
              >
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Dice5 className="w-5 h-5" />
                  </motion.div>
                  Rolling the dice...
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
