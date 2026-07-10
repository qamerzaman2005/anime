'use client';

import { useState, useEffect } from 'react';
import { useRouter } from '@/store/router';
import { motion, AnimatePresence } from 'framer-motion';
import { GENRES } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AnimeCard } from '@/components/home/AnimeCard';
import { Swords, Shield, Laugh, Heart, Wand2, Ghost, Bot, Search, 
         Sparkles, Rocket, Flame, Bolt, Mountain, Gamepad2, Star, 
         Globe, Coffee, Music, Brain, Eye, Moon, Candy, BookOpen, 
         Palette, Film, ArrowLeft, SearchX } from 'lucide-react';
import type { Anime } from '@/types';

const GENRE_META: Record<string, { icon: React.ReactNode; color: string; description: string; gradient: string; bgGradient: string }> = {
  'Action': { icon: <Swords className="w-8 h-8" />, color: 'text-red-400', description: 'High-octane battles and intense combat sequences', gradient: 'from-red-500/20 to-orange-500/20', bgGradient: 'from-red-500/30 via-red-900/10 to-transparent' },
  'Adventure': { icon: <Rocket className="w-8 h-8" />, color: 'text-emerald-400', description: 'Epic journeys and exploration of new worlds', gradient: 'from-emerald-500/20 to-teal-500/20', bgGradient: 'from-emerald-500/30 via-emerald-900/10 to-transparent' },
  'Comedy': { icon: <Laugh className="w-8 h-8" />, color: 'text-yellow-400', description: 'Laugh-out-loud humor and hilarious situations', gradient: 'from-yellow-500/20 to-amber-500/20', bgGradient: 'from-yellow-500/30 via-yellow-900/10 to-transparent' },
  'Drama': { icon: <Heart className="w-8 h-8" />, color: 'text-pink-400', description: 'Emotional storytelling and deep character development', gradient: 'from-pink-500/20 to-rose-500/20', bgGradient: 'from-pink-500/30 via-pink-900/10 to-transparent' },
  'Fantasy': { icon: <Wand2 className="w-8 h-8" />, color: 'text-violet-400', description: 'Magical worlds, spells, and mythical creatures', gradient: 'from-violet-500/20 to-purple-500/20', bgGradient: 'from-violet-500/30 via-violet-900/10 to-transparent' },
  'Horror': { icon: <Ghost className="w-8 h-8" />, color: 'text-gray-400', description: 'Spine-chilling tales and supernatural terror', gradient: 'from-gray-500/20 to-slate-500/20', bgGradient: 'from-gray-500/30 via-gray-900/10 to-transparent' },
  'Mecha': { icon: <Bot className="w-8 h-8" />, color: 'text-cyan-400', description: 'Giant robots and advanced mech warfare', gradient: 'from-cyan-500/20 to-sky-500/20', bgGradient: 'from-cyan-500/30 via-cyan-900/10 to-transparent' },
  'Mystery': { icon: <Search className="w-8 h-8" />, color: 'text-violet-300', description: 'Intriguing puzzles and detective work', gradient: 'from-violet-300/20 to-fuchsia-500/20', bgGradient: 'from-violet-300/30 via-violet-900/10 to-transparent' },
  'Romance': { icon: <Heart className="w-8 h-8" />, color: 'text-rose-400', description: 'Love stories and romantic relationships', gradient: 'from-rose-500/20 to-pink-500/20', bgGradient: 'from-rose-500/30 via-rose-900/10 to-transparent' },
  'Sci-Fi': { icon: <Bolt className="w-8 h-8" />, color: 'text-cyan-300', description: 'Futuristic technology and space exploration', gradient: 'from-cyan-300/20 to-teal-500/20', bgGradient: 'from-cyan-300/30 via-cyan-900/10 to-transparent' },
  'Slice of Life': { icon: <Coffee className="w-8 h-8" />, color: 'text-lime-400', description: 'Everyday experiences and relatable moments', gradient: 'from-lime-500/20 to-green-500/20', bgGradient: 'from-lime-500/30 via-lime-900/10 to-transparent' },
  'Sports': { icon: <Mountain className="w-8 h-8" />, color: 'text-orange-400', description: 'Competitive sports and athletic achievements', gradient: 'from-orange-500/20 to-red-500/20', bgGradient: 'from-orange-500/30 via-orange-900/10 to-transparent' },
  'Supernatural': { icon: <Eye className="w-8 h-8" />, color: 'text-fuchsia-400', description: 'Beyond natural phenomena and spiritual realms', gradient: 'from-fuchsia-500/20 to-purple-500/20', bgGradient: 'from-fuchsia-500/30 via-fuchsia-900/10 to-transparent' },
  'Thriller': { icon: <Shield className="w-8 h-8" />, color: 'text-amber-400', description: 'Suspenseful plots and edge-of-your-seat tension', gradient: 'from-amber-500/20 to-yellow-500/20', bgGradient: 'from-amber-500/30 via-amber-900/10 to-transparent' },
  'Isekai': { icon: <Globe className="w-8 h-8" />, color: 'text-teal-400', description: 'Transported to another world adventures', gradient: 'from-teal-500/20 to-emerald-500/20', bgGradient: 'from-teal-500/30 via-teal-900/10 to-transparent' },
  'Shounen': { icon: <Flame className="w-8 h-8" />, color: 'text-red-400', description: 'Action-packed series targeting young male audiences', gradient: 'from-red-500/20 to-pink-500/20', bgGradient: 'from-red-500/30 via-red-900/10 to-transparent' },
  'Shoujo': { icon: <Candy className="w-8 h-8" />, color: 'text-pink-400', description: 'Romantic and emotional stories for young women', gradient: 'from-pink-500/20 to-purple-500/20', bgGradient: 'from-pink-500/30 via-pink-900/10 to-transparent' },
  'Seinen': { icon: <BookOpen className="w-8 h-8" />, color: 'text-slate-400', description: 'Mature themes for adult audiences', gradient: 'from-slate-500/20 to-gray-500/20', bgGradient: 'from-slate-500/30 via-slate-900/10 to-transparent' },
  'Josei': { icon: <Palette className="w-8 h-8" />, color: 'text-rose-400', description: 'Realistic stories for adult female audiences', gradient: 'from-rose-500/20 to-amber-500/20', bgGradient: 'from-rose-500/30 via-rose-900/10 to-transparent' },
};

export default function GenresPage() {
  const { navigate } = useRouter();
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [genreAnime, setGenreAnime] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(false);

  const meta = selectedGenre
    ? GENRE_META[selectedGenre] || { icon: <Star className="w-8 h-8" />, color: 'text-primary', description: `Explore ${selectedGenre} anime`, gradient: 'from-primary/20 to-pink-500/20', bgGradient: 'from-primary/30 via-primary-900/10 to-transparent' }
    : null;

  useEffect(() => {
    if (!selectedGenre) {
      setGenreAnime([]);
      return;
    }
    setLoading(true);
    fetch(`/api/anime?genre=${encodeURIComponent(selectedGenre)}&limit=50&sort=rating`)
      .then((r) => r.json())
      .then((d) => {
        const data = d.data || d || [];
        setGenreAnime(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setGenreAnime([]);
        setLoading(false);
      });
  }, [selectedGenre]);

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        <AnimatePresence mode="wait">
          {selectedGenre && meta ? (
            /* ───── Genre Detail View ───── */
            <motion.div
              key="genre-detail"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Gradient top strip */}
              <div className={`relative -mx-4 -mt-8 mb-8 pt-24 pb-8 px-4 bg-gradient-to-b ${meta.bgGradient} rounded-b-2xl`}>
                <div className="max-w-7xl mx-auto">
                  {/* Back button */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mb-5 gap-2 text-muted-foreground hover:text-foreground"
                    onClick={() => setSelectedGenre(null)}
                  >
                    <ArrowLeft className="w-4 h-4" /> All Genres
                  </Button>

                  <div className="flex items-center gap-4 mb-2">
                    <div className={`${meta.color}`}>
                      {meta.icon}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold gradient-text">
                      {selectedGenre}
                    </h1>
                  </div>
                  <p className="text-sm text-muted-foreground max-w-xl mb-3">
                    {meta.description}
                  </p>
                  {!loading && (
                    <Badge variant="secondary" className="text-xs bg-white/5">
                      {genreAnime.length} anime found in {selectedGenre}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Anime grid */}
              {loading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="rounded-lg overflow-hidden bg-card border border-border/50">
                      <Skeleton className="aspect-[3/4] w-full rounded-none" />
                      <div className="p-3 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : genreAnime.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {genreAnime.map((anime, i) => (
                    <div key={anime.id} className="hover-lift">
                      <AnimeCard anime={anime} index={i} />
                    </div>
                  ))}
                </div>
              ) : (
                /* Empty state */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-20 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-surface-2 flex items-center justify-center mb-4">
                    <SearchX className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-1">No anime found</h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    There are no anime in the {selectedGenre} genre yet. Check back later or try a different genre.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-6"
                    onClick={() => setSelectedGenre(null)}
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Genres
                  </Button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            /* ───── All Genres Grid View ───── */
            <motion.div
              key="genres-grid"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Header */}
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-2">
                  <Film className="w-7 h-7 text-primary" />
                  <h1 className="text-3xl font-bold gradient-text">Explore Genres</h1>
                </div>
                <p className="text-muted-foreground max-w-2xl">
                  Discover anime by genre. From action-packed shounen to heartwarming slice of life, find your next favorite series.
                </p>
              </div>

              {/* Genre Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {GENRES.map((genre, i) => {
                  const gMeta = GENRE_META[genre] || { icon: <Star className="w-8 h-8" />, color: 'text-primary', description: `Explore ${genre} anime`, gradient: 'from-primary/20 to-pink-500/20' };
                  return (
                    <motion.div
                      key={genre}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      onClick={() => setSelectedGenre(genre)}
                      className={`glass-card glass-card-hover p-6 cursor-pointer group relative overflow-hidden`}
                    >
                      {/* Background gradient on hover */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${gMeta.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                      
                      <div className="relative z-10">
                        <div className="flex items-start justify-between mb-3">
                          <div className={`${gMeta.color} transition-transform duration-300 group-hover:scale-110`}>
                            {gMeta.icon}
                          </div>
                          <Badge variant="secondary" className="text-[10px] bg-white/5">
                            Browse
                          </Badge>
                        </div>
                        <h3 className="text-lg font-bold mb-1.5">{genre}</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">{gMeta.description}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Popular genre combos */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-12"
              >
                <h2 className="text-xl font-bold mb-4">Popular Combinations</h2>
                <div className="flex flex-wrap gap-2">
                  {[
                    ['Action', 'Fantasy'], ['Romance', 'Comedy'], ['Action', 'Shounen'],
                    ['Fantasy', 'Isekai'], ['Drama', 'Romance'], ['Sci-Fi', 'Mecha'],
                    ['Horror', 'Supernatural'], ['Comedy', 'Slice of Life'],
                  ].map(([a, b]) => (
                    <button
                      key={`${a}-${b}`}
                      onClick={() => navigate({ page: 'browse', genre: a })}
                      className="glass-card px-4 py-2 rounded-full text-sm hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/10"
                    >
                      <span className="text-primary">{a}</span>
                      <span className="text-muted-foreground mx-1">+</span>
                      <span className="text-pink-400">{b}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}