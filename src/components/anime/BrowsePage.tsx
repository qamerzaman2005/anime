'use client';

import { useState, useEffect } from 'react';
import { useRouter } from '@/store/router';
import { AnimeCard, AnimeCardSkeleton } from '@/components/home/AnimeCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Grid3X3, List, Search, SlidersHorizontal, X, ChevronLeft, ChevronRight, Shuffle, Star, Play, SearchX } from 'lucide-react';
import { GENRES, SEASONS, TYPES, STATUSES, SORT_OPTIONS, type Anime } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';

function RatingStars({ rating }: { rating: number }) {
  const scaled = rating / 2;
  const fullStars = Math.floor(scaled);
  const hasHalf = (scaled % 1) >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: fullStars }).map((_, i) => (
        <Star key={`full-${i}`} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
      ))}
      {hasHalf && (
        <div className="relative">
          <Star className="w-3.5 h-3.5 text-muted-foreground/30" />
          <div className="absolute inset-0 overflow-hidden w-1/2">
            <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
          </div>
        </div>
      )}
      {Array.from({ length: emptyStars }).map((_, i) => (
        <Star key={`empty-${i}`} className="w-3.5 h-3.5 text-muted-foreground/30" />
      ))}
      <span className="text-xs text-muted-foreground ml-1.5 font-medium">{rating.toFixed(1)}</span>
    </div>
  );
}

function getRankBorderColor(rank: number): string {
  if (rank <= 3) return 'border-l-primary';
  if (rank <= 6) return 'border-l-pink-500';
  return 'border-l-border';
}

function getRankTextColor(rank: number): string {
  if (rank === 1) return 'text-yellow-400 font-bold';
  if (rank === 2) return 'text-gray-300 font-bold';
  if (rank === 3) return 'text-amber-600 font-bold';
  return 'text-muted-foreground font-medium';
}

function getRankBgColor(rank: number): string {
  if (rank === 1) return 'bg-yellow-400/10';
  if (rank === 2) return 'bg-gray-300/10';
  if (rank === 3) return 'bg-amber-600/10';
  return '';
}

function BrowseListSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className={`flex items-center gap-4 py-4 px-4 border-l-2 ${getRankBorderColor(i + 1)} border border-border/50 rounded-r-lg`}
        >
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${getRankBgColor(i + 1)}`}>
            <Skeleton className="w-5 h-5 rounded" />
          </div>
          <Skeleton className="w-14 h-20 rounded-lg shrink-0" />
          <div className="flex-1 min-w-0 space-y-2">
            <Skeleton className="h-5 w-3/5 rounded" />
            <div className="flex gap-1.5">
              {Array.from({ length: 5 }).map((_, j) => (
                <Skeleton key={j} className="w-3.5 h-3.5 rounded-full" />
              ))}
              <Skeleton className="h-3 w-8 rounded ml-1.5" />
            </div>
            <div className="flex gap-1.5">
              <Skeleton className="h-5 w-14 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-12 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-4/5 rounded" />
          </div>
          <div className="w-10 h-10 shrink-0" />
        </div>
      ))}
    </div>
  );
}

interface FilterTag {
  key: string;
  label: string;
  onRemove: () => void;
}

export default function BrowsePage() {
  const { route, navigate } = useRouter();
  const [anime, setAnime] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [searchQ, setSearchQ] = useState('');
  const [genre, setGenre] = useState(route.tab === 'genre' ? route.id : '');
  const [season, setSeason] = useState(route.season || '');
  const [year, setYear] = useState(route.year || '');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState(route.sort || 'views');
  const [showFilters, setShowFilters] = useState(false);
  const limit = 24;

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(limit), sort });
    if (searchQ) params.set('search', searchQ);
    if (genre) params.set('genre', genre);
    if (season) params.set('season', season);
    if (year) params.set('year', year);
    if (type) params.set('type', type);
    if (status) params.set('status', status);

    fetch(`/api/anime?${params}`)
      .then(r => r.json()).then(d => {
        setAnime(d.data || []);
        setTotal(d.pagination?.total || 0);
        setLoading(false);
      }).catch(() => setLoading(false));
  }, [page, sort, searchQ, genre, season, year, type, status]);

  const totalPages = Math.ceil(total / limit);

  const clearAllFilters = () => {
    setGenre('');
    setSeason('');
    setYear('');
    setType('');
    setStatus('');
    setSearchQ('');
    setPage(1);
  };

  const filterTags: FilterTag[] = [
    ...(searchQ ? [{ key: 'search', label: `Search: "${searchQ}"`, onRemove: () => { setSearchQ(''); setPage(1); } }] : []),
    ...(genre ? [{ key: 'genre', label: `Genre: ${genre}`, onRemove: () => { setGenre(''); setPage(1); } }] : []),
    ...(type ? [{ key: 'type', label: `Type: ${type}`, onRemove: () => { setType(''); setPage(1); } }] : []),
    ...(status ? [{ key: 'status', label: `Status: ${status}`, onRemove: () => { setStatus(''); setPage(1); } }] : []),
    ...(season ? [{ key: 'season', label: `Season: ${season}`, onRemove: () => { setSeason(''); setPage(1); } }] : []),
    ...(year ? [{ key: 'year', label: `Year: ${year}`, onRemove: () => { setYear(''); setPage(1); } }] : []),
  ];

  const currentPageCount = anime.length;
  const endCount = (page - 1) * limit + currentPageCount;

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                {genre ? genre : season ? `${season} ${year || ''}` : 'Browse Anime'}
              </h1>
              {!loading && anime.length > 0 && (
                <motion.p
                  key={`${endCount}-${total}`}
                  className="text-sm text-muted-foreground mt-1"
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  Showing <span className="text-foreground font-medium">{endCount}</span> of{' '}
                  <span className="text-foreground font-medium">{total}</span> anime
                </motion.p>
              )}
              {loading && (
                <p className="text-sm text-muted-foreground mt-1">Loading...</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  const randomIdx = Math.floor(Math.random() * anime.length);
                  if (anime[randomIdx]) navigate({ page: 'anime', id: anime[randomIdx].id });
                }}
                className="text-muted-foreground hover:text-primary"
              >
                <Shuffle className="w-4 h-4" />
              </Button>
              <Button variant={showFilters ? 'secondary' : 'ghost'} size="sm" onClick={() => setShowFilters(!showFilters)} className="gap-2">
                <SlidersHorizontal className="w-4 h-4" /> Filters
              </Button>
              <div className="hidden sm:flex items-center border border-border rounded-md">
                <Button variant={view === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-9 w-9 rounded-r-none" onClick={() => setView('grid')}>
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button variant={view === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-9 w-9 rounded-l-none" onClick={() => setView('list')}>
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Search & Sort */}
          <div className="flex gap-3 mb-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search anime..."
                value={searchQ}
                onChange={(e) => { setSearchQ(e.target.value); setPage(1); }}
                className="pl-9 search-glow"
              />
            </div>
            <Select value={sort} onValueChange={(v) => { setSort(v); setPage(1); }}>
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map(o => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Active Filter Tags */}
          <AnimatePresence>
            {filterTags.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mb-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {filterTags.map((tag) => (
                    <motion.div
                      key={tag.key}
                      layout
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Badge
                        variant="secondary"
                        className="gap-1.5 pr-1 pl-2.5 py-1 text-xs font-medium border border-primary/20 bg-primary/5 text-primary/90 hover:bg-primary/10 cursor-default"
                      >
                        {tag.label}
                        <button
                          onClick={tag.onRemove}
                          className="ml-0.5 w-4 h-4 rounded-full flex items-center justify-center hover:bg-primary/20 transition-colors"
                          aria-label={`Remove ${tag.label} filter`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    </motion.div>
                  ))}
                  {filterTags.length >= 2 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 text-xs text-muted-foreground hover:text-foreground"
                        onClick={clearAllFilters}
                      >
                        Clear All
                      </Button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="glass-card p-4 mb-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Genre</label>
                    <Select value={genre} onValueChange={(v) => { setGenre(v === 'all' ? '' : v); setPage(1); }}>
                      <SelectTrigger><SelectValue placeholder="All Genres" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Genres</SelectItem>
                        {GENRES.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Season</label>
                    <Select value={season} onValueChange={(v) => { setSeason(v === 'all' ? '' : v); setPage(1); }}>
                      <SelectTrigger><SelectValue placeholder="All Seasons" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Seasons</SelectItem>
                        {SEASONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Type</label>
                    <Select value={type} onValueChange={(v) => { setType(v === 'all' ? '' : v); setPage(1); }}>
                      <SelectTrigger><SelectValue placeholder="All Types" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        {TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Status</label>
                    <Select value={status} onValueChange={(v) => { setStatus(v === 'all' ? '' : v); setPage(1); }}>
                      <SelectTrigger><SelectValue placeholder="All Status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Content */}
        {loading ? (
          view === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {[...Array(12)].map((_, i) => <AnimeCardSkeleton key={i} />)}
            </div>
          ) : (
            <BrowseListSkeleton />
          )
        ) : anime.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="flex flex-col items-center justify-center py-24 px-4"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: 'backOut' }}
              className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6"
            >
              <SearchX className="w-10 h-10 text-primary/60" strokeWidth={1.5} />
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="text-2xl font-bold text-foreground mb-2"
            >
              No anime found
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="text-sm text-muted-foreground mb-8 text-center max-w-sm"
            >
              Try adjusting your filters or search terms to discover more anime
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
            >
              <Button
                onClick={clearAllFilters}
                className="bg-gradient-to-r from-primary to-pink-500 hover:from-primary/90 hover:to-pink-500/90 text-white font-medium px-6 h-10 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-shadow"
              >
                Clear Filters
              </Button>
            </motion.div>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            {view === 'grid' ? (
              <motion.div
                key="grid-view"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
                layout
              >
                {anime.map((a, i) => (
                  <AnimeCard key={a.id} anime={a} index={i} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="list-view"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="space-y-2"
              >
                {anime.map((a, i) => {
                  const rank = i + 1;
                  const genreList = a.genres?.split(',').map(g => g.trim()).filter(Boolean) || [];
                  return (
                    <motion.div
                      key={a.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className={`group relative glass-card flex items-center gap-4 py-4 px-4 cursor-pointer border-l-2 ${getRankBorderColor(rank)} border border-border/50 rounded-r-lg transition-all duration-200 hover:scale-[1.01] hover:shadow-[0_0_20px_rgba(var(--primary),0.15)] hover:border-l-primary/60`}
                      onClick={() => navigate({ page: 'anime', id: a.id })}
                    >
                      {/* Rank Number */}
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${getRankBgColor(rank)}`}>
                        <span className={`text-lg ${getRankTextColor(rank)}`}>
                          {rank}
                        </span>
                      </div>

                      {/* Poster */}
                      <img
                        src={a.posterUrl}
                        alt={a.title}
                        className="w-14 h-20 object-cover rounded-lg shrink-0 shadow-md"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm md:text-base truncate group-hover:text-primary transition-colors">{a.title}</h3>
                        <div className="mt-1.5">
                          <RatingStars rating={a.rating} />
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {a.type} · {a.episodesCount} ep · {a.year} · {a.studio}
                        </div>
                        {/* Genre Pills */}
                        {genreList.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {genreList.slice(0, 4).map(g => (
                              <span
                                key={g}
                                className="inline-flex items-center px-2 py-0.5 text-[10px] font-medium rounded-full bg-primary/10 text-primary/80 border border-primary/20"
                              >
                                {g}
                              </span>
                            ))}
                            {genreList.length > 4 && (
                              <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-medium rounded-full bg-surface-3 text-muted-foreground">
                                +{genreList.length - 4}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Play Button - visible on hover */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (a.id) navigate({ page: 'anime', id: a.id });
                          }}
                          className="w-10 h-10 rounded-full bg-primary hover:bg-primary/90 flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:scale-110"
                        >
                          <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (page <= 3) {
                pageNum = i + 1;
              } else if (page >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = page - 2 + i;
              }
              return (
                <Button
                  key={pageNum}
                  variant={pageNum === page ? 'default' : 'outline'}
                  size="sm"
                  className="w-9"
                  onClick={() => setPage(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}