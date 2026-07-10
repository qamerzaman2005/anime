'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from '@/store/router';
import { Skeleton } from '@/components/ui/skeleton';
import { Play, Clock, Tv, Star, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';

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

const PER_PAGE = 20;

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

export default function EpisodesPage() {
  const { navigate } = useRouter();
  const [episodes, setEpisodes] = useState<EpisodeWithAnime[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchEpisodes = useCallback((p: number, q: string, s: string) => {
    setLoading(true);
    let url = `/api/episodes?limit=${PER_PAGE}&page=${p}`;
    if (q.trim()) url += `&search=${encodeURIComponent(q.trim())}`;
    if (s) url += `&status=${encodeURIComponent(s)}`;
    fetch(url)
      .then(r => r.json())
      .then(d => {
        setEpisodes(d.data || []);
        setTotalPages(d.pagination?.totalPages || 1);
        setTotal(d.pagination?.total || 0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchEpisodes(page, searchQuery, statusFilter);
  }, [page, searchQuery, statusFilter, fetchEpisodes]);

  const handleSearch = (q: string) => {
    setSearchInput(q);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      setSearchQuery(q);
      setPage(1);
    }, 400);
  };

  const handleStatusFilter = (s: string) => {
    setStatusFilter(s);
    setPage(1);
  };

  const handlePlay = (ep: EpisodeWithAnime) => {
    navigate({ page: 'watch', id: ep.animeId, episodeNumber: String(ep.episodeNumber) });
  };

  const handleAnimeClick = (animeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigate({ page: 'anime', id: animeId });
  };

  // Page numbers to show
  const getPageNumbers = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: number[] = [];
    pages.push(1);
    if (page > 3) pages.push(-1); // ellipsis
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
      pages.push(i);
    }
    if (page < totalPages - 2) pages.push(-2); // ellipsis
    pages.push(totalPages);
    return pages;
  };

  return (
    <div className="min-h-screen">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 pt-6 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-8 rounded-full bg-gradient-to-b from-emerald-500 to-teal-500" />
            <div>
              <h1 className="text-2xl font-bold">All Episodes</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {total > 0 ? `${total} episodes available` : 'Browse all episodes'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Status filter tabs */}
            <div className="hidden sm:flex items-center gap-1 bg-surface-3/50 rounded-lg p-1">
              {[['', 'All'], ['Airing', 'Ongoing'], ['Completed', 'Completed']].map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => handleStatusFilter(val)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${statusFilter === val ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {/* Search */}
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50 pointer-events-none" />
              <Input
                placeholder="Search episodes..."
                value={searchInput}
                onChange={e => handleSearch(e.target.value)}
                className="pl-9 h-9 bg-surface-3/50"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Episodes Grid */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {[...Array(PER_PAGE)].map((_, i) => (
              <div key={i} className="rounded-lg overflow-hidden bg-card border border-border/50">
                <Skeleton className="aspect-[3/4] w-full" />
                <div className="p-2.5 space-y-2">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : episodes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Tv className="w-14 h-14 mb-4 opacity-20" />
            <p className="text-lg font-medium">No episodes found</p>
            <p className="text-sm mt-1">Try adjusting your search</p>
          </div>
        ) : (
          <>
            <motion.div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <AnimatePresence mode="popLayout">
                {episodes.map((ep, i) => (
                  <EpisodeCard
                    key={ep.id}
                    episode={ep}
                    index={i}
                    onPlay={handlePlay}
                    onAnimeClick={handleAnimeClick}
                  />
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-1.5 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0"
                  disabled={page <= 1}
                  onClick={() => setPage(p => p - 1)}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>

                {getPageNumbers().map((p, idx) =>
                  p < 0 ? (
                    <span key={`ellipsis-${idx}`} className="px-1 text-muted-foreground/50 text-sm">
                      ...
                    </span>
                  ) : (
                    <Button
                      key={p}
                      variant={p === page ? 'default' : 'outline'}
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    >
                      {p}
                    </Button>
                  )
                )}

                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0"
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => p + 1)}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            )}

            {/* Page info */}
            <p className="text-center text-xs text-muted-foreground/50 mt-3">
              Page {page} of {totalPages} · {total} episodes total
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/* ================================================================
   PORTRAIT EPISODE CARD (shared with home section)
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
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ delay: index * 0.03, duration: 0.25 }}
      className="group cursor-pointer rounded-lg overflow-hidden bg-card border border-border/50 hover:border-emerald-500/30 transition-all hover:shadow-lg hover:shadow-emerald-500/5"
      onClick={() => onPlay(episode)}
    >
      {/* Portrait Thumbnail */}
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

        {/* Hover overlay */}
        <div className="absolute inset-0 opacity-0 transition-opacity duration-300">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/90 flex items-center justify-center scale-75 group-hover:scale-100 transition-transform duration-300 shadow-lg shadow-emerald-500/30 backdrop-blur-sm">
              <Play className="w-5 h-5 text-white fill-white ml-0.5" />
            </div>
          </div>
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