'use client';

import { useState, useEffect } from 'react';
import { useRouter } from '@/store/router';
import { useAuth } from '@/store/auth';
import { AnimeCard } from '@/components/home/AnimeCard';
import { CommentSection } from '@/components/social/CommentSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Play, Plus, Heart, Share2, CheckCircle,
  ChevronLeft,
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { Anime } from '@/types';
import { toast } from 'sonner';
import { SharePopover } from '@/components/social/SocialShare';
import AnimeRecommendations from '@/components/anime/AnimeRecommendations';
import AnimeStaffSection from '@/components/anime/AnimeStaffSection';

export default function AnimeDetailPage() {
  const { route, navigate, goBack } = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [anime, setAnime] = useState<Anime | null>(null);
  const [loading, setLoading] = useState(true);
  const [watchStatus, setWatchStatus] = useState<string | null>(null);
  const [showShare, setShowShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [relatedAnime, setRelatedAnime] = useState<Anime[]>([]);

  useEffect(() => {
    if (!route.id) return;
    setLoading(true);
    fetch(`/api/anime/${route.id}`)
      .then(r => r.json()).then(d => { setAnime(d); setLoading(false); }).catch(() => setLoading(false));
    fetch('/api/anime?limit=12&sort=rating')
      .then(r => r.json()).then(d => {
        const data = d.data || [];
        if (anime) {
          const currentGenres = anime.genres ? anime.genres.split(',').map(g => g.trim().toLowerCase()).filter(Boolean) : [];
          const scored = data
            .filter((a: Anime) => a.id !== anime.id)
            .map((a: Anime) => {
              const aGenres = a.genres ? a.genres.split(',').map(g => g.trim().toLowerCase()).filter(Boolean) : [];
              const matchCount = aGenres.filter(g => currentGenres.includes(g)).length;
              return { anime: a, matchCount };
            })
            .sort((a: { matchCount: number; anime: Anime }, b: { matchCount: number; anime: Anime }) => {
              if (b.matchCount !== a.matchCount) return b.matchCount - a.matchCount;
              return b.anime.rating - a.anime.rating;
            });
          const genreMatches = scored.filter((s: { matchCount: number }) => s.matchCount > 0);
          setRelatedAnime((genreMatches.length > 0 ? genreMatches : scored).slice(0, 6).map((s: { anime: Anime }) => s.anime));
        } else {
          setRelatedAnime(data.filter((a: Anime) => a.id !== route.id).slice(0, 6));
        }
      }).catch(() => {});
  }, [route.id, anime?.genres]);

  useEffect(() => {
    if (!isAuthenticated || !user || !route.id) return;
    fetch('/api/watchlist', { headers: { 'X-User-Id': user.id } })
      .then(r => r.json())
      .then(d => {
        const entry = d.find((e: { animeId: string; status: string }) => e.animeId === route.id);
        setWatchStatus(entry?.status || null);
      }).catch(() => {});
  }, [isAuthenticated, user, route.id]);

  const toggleWatchlist = async (status: string) => {
    if (!isAuthenticated || !user) { navigate({ page: 'login' }); return; }
    if (watchStatus === status) {
      await fetch('/api/watchlist', { method: 'DELETE', headers: { 'Content-Type': 'application/json', 'X-User-Id': user.id }, body: JSON.stringify({ animeId: route.id, status }) });
      setWatchStatus(null);
      toast.success('Removed from list');
    } else {
      await fetch('/api/watchlist', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-User-Id': user.id }, body: JSON.stringify({ animeId: route.id, status }) });
      setWatchStatus(status);
      toast.success('Added to ' + status.replace('_', ' '));
    }
  };

  const shareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Link copied!');
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-16">
        <div className="h-[300px] md:h-[400px] shimmer" />
        <div className="max-w-7xl mx-auto px-4 -mt-24 relative z-10">
          <div className="flex gap-6">
            <Skeleton className="w-48 h-72 rounded-lg shrink-0 hidden md:block" />
            <div className="flex-1 space-y-4">
              <Skeleton className="h-10 w-96" />
              <Skeleton className="h-4 w-64" />
              <div className="flex gap-2"><Skeleton className="h-6 w-16" /><Skeleton className="h-6 w-16" /><Skeleton className="h-6 w-16" /></div>
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-6xl mb-4">😵</p>
          <p className="text-xl font-medium">Anime not found</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate({ page: 'home' })}>Go Home</Button>
        </div>
      </div>
    );
  }

  const genres = anime.genres ? anime.genres.split(',').filter(Boolean) : [];

  return (
    <div className="min-h-screen pt-16">
      {/* Banner */}
      <div className="relative h-[250px] md:h-[400px] overflow-hidden">
        {anime.bannerUrl ? (
          <img src={anime.bannerUrl} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-pink-500/20" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-32 md:-mt-40 relative z-10 pb-12">
        {/* Back button */}
        <Button variant="ghost" size="sm" className="mb-4 gap-2 text-muted-foreground" onClick={goBack}>
          <ChevronLeft className="w-4 h-4" /> Back
        </Button>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Poster */}
          <div className="shrink-0 mx-auto md:mx-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-44 md:w-56 rounded-lg overflow-hidden shadow-2xl shadow-primary/10 border border-border/50"
            >
              {anime.posterUrl ? (
                <img src={anime.posterUrl} alt={anime.title} className="w-full aspect-[3/4] object-cover" />
              ) : (
                <div className="w-full aspect-[3/4] bg-surface-3 flex items-center justify-center"><span className="text-5xl">🎬</span></div>
              )}
            </motion.div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {anime.status === 'Airing' && <Badge className="bg-green-500/90 text-white border-0 animate-pulse-neon">Airing</Badge>}
                <Badge variant="outline" className="border-primary/50 text-primary">{anime.type}</Badge>
              </div>

              <h1 className="text-2xl md:text-4xl font-bold mb-1">{anime.title}</h1>
              {(anime.titleJapanese || anime.titleRomaji) && (
                <p className="text-sm text-muted-foreground mb-3">
                  {anime.titleJapanese || anime.titleRomaji}
                </p>
              )}

              {/* Genres */}
              <div className="flex flex-wrap gap-2 mb-4">
                {genres.map(g => (
                  <button key={g} onClick={() => navigate({ page: 'browse', tab: 'genre', id: g })} className="genre-tag px-3 py-1 rounded-full text-xs font-medium hover:bg-primary/30">
                    {g}
                  </button>
                ))}
              </div>

              {/* Info Cards Grid */}
              <AnimeStaffSection anime={anime} />

              {/* Synopsis */}
              <p className="text-sm text-muted-foreground leading-relaxed mb-6 max-w-3xl">
                {anime.synopsis || 'No synopsis available.'}
              </p>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-primary to-pink-500 hover:from-primary/90 hover:to-pink-500/90 text-white gap-2 shadow-lg shadow-primary/25"
                  onClick={() => navigate({ page: 'watch', id: anime.id, episodeNumber: '1' })}
                >
                  <Play className="w-5 h-5 fill-white" /> Watch Now
                </Button>

                <Button variant="outline" size="lg" className={`gap-2 ${watchStatus === 'watching' ? 'border-primary bg-primary/10 text-primary' : ''}`} onClick={() => toggleWatchlist('watching')}>
                  <Plus className="w-4 h-4" /> {watchStatus === 'watching' ? 'Watching' : 'Watchlist'}
                </Button>
                <Button variant="outline" size="lg" className={`gap-2 ${watchStatus === 'favorites' ? 'border-pink-500 bg-pink-500/10 text-pink-500' : ''}`} onClick={() => toggleWatchlist('favorites')}>
                  <Heart className={`w-4 h-4 ${watchStatus === 'favorites' ? 'fill-pink-500' : ''}`} /> Favorites
                </Button>
                <Button variant="outline" size="lg" className={`gap-2 ${watchStatus === 'completed' ? 'border-green-500 bg-green-500/10 text-green-500' : ''}`} onClick={() => toggleWatchlist('completed')}>
                  <CheckCircle className="w-4 h-4" /> Completed
                </Button>

                <div className="relative">
                  <Button variant="outline" size="icon" className={`h-11 w-11 ${showShare ? 'bg-primary/10 border-primary/50' : ''}`} onClick={() => setShowShare(!showShare)}>
                    <Share2 className="w-4 h-4" />
                  </Button>
                  {showShare && (
                    <SharePopover title={anime.title} onClose={() => setShowShare(false)} />
                  )}
                </div>
              </div>
            </motion.div>

            {/* Trailer */}
            {anime.trailerUrl && (
              <div className="mb-6">
                <h3 className="font-semibold mb-2">Trailer</h3>
                <div className="aspect-video rounded-lg overflow-hidden max-w-2xl bg-black">
                  <iframe src={anime.trailerUrl} className="w-full h-full" allowFullScreen allow="autoplay; encrypted-media" />
                </div>
              </div>
            )}
          </div>
        </div>

        <Separator className="my-8" />

        {/* Episodes + Comments Tabs */}
        <Tabs defaultValue="episodes" className="mt-6">
          <TabsList className="bg-surface-2">
            <TabsTrigger value="episodes">Episodes ({anime.episodes?.length || 0})</TabsTrigger>
            <TabsTrigger value="comments">Comments</TabsTrigger>
            <TabsTrigger value="related">Related</TabsTrigger>
          </TabsList>

          <TabsContent value="episodes" className="mt-4">
            <div className="space-y-2">
              {(anime.episodes || []).map((ep, i) => (
                <motion.div
                  key={ep.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="episode-item flex items-center gap-4 p-3 rounded-lg cursor-pointer hover:bg-surface-2 border border-transparent hover:border-border/50 transition-all"
                  onClick={() => navigate({ page: 'watch', id: anime.id, episodeNumber: String(ep.episodeNumber) })}
                >
                  <div className="w-10 h-10 rounded-lg bg-surface-3 flex items-center justify-center shrink-0 font-mono text-sm font-bold text-muted-foreground">
                    {ep.episodeNumber}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {ep.title || `Episode ${ep.episodeNumber}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {ep.airedDate && `${ep.airedDate} · `}{Math.floor(ep.duration / 60)} min
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="secondary" className="text-xs">
                      {ep.videoServers?.length || 0} servers
                    </Badge>
                    <Play className="w-4 h-4 text-primary" />
                  </div>
                </motion.div>
              ))}
              {(!anime.episodes || anime.episodes.length === 0) && (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-3xl mb-2">🎬</p>
                  <p>No episodes available yet</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="comments" className="mt-4">
            <CommentSection animeId={anime.id} />
          </TabsContent>

          <TabsContent value="related" className="mt-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {relatedAnime.slice(0, 6).map((a, i) => (
                <AnimeCard key={a.id} anime={a} index={i} />
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <Separator className="my-8" />

        {/* Recommendations */}
        <AnimeRecommendations
          animeId={anime.id}
          animeTitle={anime.title}
          genres={anime.genres || ''}
        />
      </div>
    </div>
  );
}