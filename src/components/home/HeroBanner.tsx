'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from '@/store/router';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Plus, Info, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Anime } from '@/types';

export default function HeroBanner() {
  const { navigate } = useRouter();
  const [anime, setAnime] = useState<Anime[]>([]);
  const [current, setCurrent] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/anime?featured=true&limit=5')
      .then(r => r.json()).then(d => { setAnime(d.data || []); setIsLoading(false); }).catch(() => setIsLoading(false));
  }, []);

  const next = useCallback(() => setCurrent(c => (c + 1) % anime.length), [anime.length]);
  const prev = useCallback(() => setCurrent(c => (c - 1 + anime.length) % anime.length), [anime.length]);

  useEffect(() => {
    if (anime.length <= 1) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [anime.length, next]);

  if (isLoading) {
    return (
      <div className="relative h-[55vh] md:h-[70vh] bg-surface-2 shimmer">
        <div className="absolute inset-0 hero-gradient" />
      </div>
    );
  }

  if (anime.length === 0) return null;

  const item = anime[current];
  const genres = item.genres ? item.genres.split(',') : [];

  const textVariants = {
    enter: { opacity: 0, y: 30 },
    center: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  return (
    <div className="relative h-[55vh] md:h-[70vh] overflow-hidden group">
      {/* Background images */}
      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          {item.bannerUrl ? (
            <img src={item.bannerUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-pink-500/20" />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Gradients */}
      <div className="absolute inset-0 hero-gradient" />
      <div className="absolute inset-0 hero-gradient-bottom" />

      {/* Decorative side accent line */}
      <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-gradient-to-b from-primary via-pink-500 to-cyan-400 rounded-r-full opacity-40 hidden md:block" />

      {/* Content */}
      <div className="absolute inset-0 flex items-end pb-12 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={`content-${item.id}`}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.5 }}
              variants={{
                enter: { opacity: 0, y: 40 },
                center: { opacity: 1, y: 0, transition: { delay: 0.15, staggerChildren: 0.08 } },
                exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
              }}
              className="max-w-2xl"
            >
              {/* Genre tags */}
              <motion.div variants={textVariants} className="flex flex-wrap items-center gap-2 mb-4">
                {genres.slice(0, 4).map((g, gi) => (
                  <motion.span
                    key={g}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: gi * 0.05 }}
                    className="genre-tag px-3 py-1 rounded-full text-xs font-medium"
                  >
                    {g}
                  </motion.span>
                ))}
                <Badge variant="outline" className="border-primary/50 text-primary text-xs">
                  {item.type} · {item.episodesCount} Episodes
                </Badge>
                {item.rating > 0 && (
                  <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs font-medium">
                    ★ {item.rating.toFixed(1)}
                  </Badge>
                )}
              </motion.div>

              {/* Title */}
              <motion.h1
                variants={textVariants}
                className="text-3xl md:text-5xl font-black mb-2 leading-tight tracking-tight"
              >
                <span className="bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent drop-shadow-2xl">
                  {item.title}
                </span>
              </motion.h1>

              {/* Japanese title */}
              {item.titleJapanese && (
                <motion.p variants={textVariants} className="text-sm text-white/50 mb-4 font-medium">
                  {item.titleJapanese}
                </motion.p>
              )}

              {/* Synopsis */}
              <motion.p
                variants={textVariants}
                className="text-sm md:text-base text-white/70 line-clamp-2 md:line-clamp-3 mb-6 leading-relaxed max-w-xl"
              >
                {item.synopsis}
              </motion.p>

              {/* Action buttons */}
              <motion.div variants={textVariants} className="flex items-center gap-3">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-primary to-pink-500 hover:from-primary/90 hover:to-pink-500/90 text-white gap-2 shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-shadow"
                  onClick={() => navigate({ page: 'watch', id: item.id, episodeNumber: '1' })}
                >
                  <Play className="w-5 h-5 fill-white" /> Watch Now
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/20 hover:bg-white/10 hover:border-white/40 text-white gap-2 backdrop-blur-sm transition-all"
                  onClick={() => navigate({ page: 'anime', id: item.id })}
                >
                  <Info className="w-5 h-5" /> Details
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/20 hover:bg-white/10 hover:border-white/40 text-white backdrop-blur-sm transition-all"
                >
                  <Plus className="w-5 h-5" />
                </Button>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation arrows */}
      {anime.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center hover:bg-primary/50 border border-white/10 hover:border-primary/50 transition-all opacity-0 group-hover:opacity-100"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center hover:bg-primary/50 border border-white/10 hover:border-primary/50 transition-all opacity-0 group-hover:opacity-100"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-4 md:bottom-6 right-4 md:right-auto md:left-1/2 md:-translate-x-1/2 flex items-center gap-2">
            {anime.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i === current ? 'w-10 bg-gradient-to-r from-primary to-pink-500' : 'w-3 bg-white/30 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}