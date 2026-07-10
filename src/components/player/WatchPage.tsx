'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from '@/store/router';
import { useAuth } from '@/store/auth';
import { usePlayer } from '@/store/player';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize, Settings,
  SkipForward, SkipBack, ChevronLeft, Monitor, PictureInPicture2,
  ArrowLeft, Server, Gauge, Flag,
  Repeat, X, PanelRightClose, PanelRightOpen,
  Star, Calendar, Clock, Film, Heart, BookmarkPlus, BookmarkCheck,
  Share2, MessageCircle, List, Search, ChevronRight, Eye, Users,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Hls from 'hls.js';
import { VideoReportDialog } from '@/components/player/VideoReportDialog';
import { CommentSection } from '@/components/social/CommentSection';
import { toast } from 'sonner';
import type { Anime, Episode, VideoServer } from '@/types';

const RANGE_SIZE = 100;

export default function WatchPage() {
  const { route, navigate, goBack } = useRouter();
  const { user, isAuthenticated } = useAuth();
  const player = usePlayer();
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [anime, setAnime] = useState<Anime | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [currentEp, setCurrentEp] = useState<Episode | null>(null);
  const [servers, setServers] = useState<VideoServer[]>([]);
  const [activeServer, setActiveServer] = useState<VideoServer | null>(null);
  const [loading, setLoading] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showEpisodes, setShowEpisodes] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isTheater, setIsTheater] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState(0);
  const [showReport, setShowReport] = useState(false);
  const [isPiP, setIsPiP] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [serverFailed, setServerFailed] = useState(false);
  const [watchProgress, setWatchProgress] = useState<Map<string, { progress: number; completed: boolean; duration: number }>>(new Map());
  const [theaterEpisodesVisible, setTheaterEpisodesVisible] = useState(false);
  const [autoNextCountdown, setAutoNextCountdown] = useState<number | null>(null);
  const autoNextTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [watchlistStatus, setWatchlistStatus] = useState<string | null>(null);
  const [mobileEpisodesOpen, setMobileEpisodesOpen] = useState(false);
  const [epSearchQuery, setEpSearchQuery] = useState('');
  const [activeRangeIdx, setActiveRangeIdx] = useState(0);
  const [showDescription, setShowDescription] = useState(false);
  const [nextEp, setNextEp] = useState<Episode | null>(null);
  const [prevEp, setPrevEp] = useState<Episode | null>(null);

  // Episode range pagination
  const ranges = useMemo(() => {
    if (episodes.length === 0) return [{ start: 1, end: 1 }];
    const maxEp = Math.max(...episodes.map(e => e.episodeNumber));
    const totalRanges = Math.ceil(maxEp / RANGE_SIZE);
    return Array.from({ length: totalRanges }, (_, i) => ({
      start: i * RANGE_SIZE + 1,
      end: Math.min((i + 1) * RANGE_SIZE, maxEp),
    }));
  }, [episodes]);

  // Filtered episodes for sidebar
  const filteredEpisodes = useMemo(() => {
    const range = ranges[activeRangeIdx] || ranges[0];
    let eps = episodes.filter(e => e.episodeNumber >= range.start && e.episodeNumber <= range.end);
    if (epSearchQuery.trim()) {
      const q = epSearchQuery.toLowerCase();
      eps = episodes.filter(e =>
        e.episodeNumber.toString().includes(q) ||
        (e.title && e.title.toLowerCase().includes(q))
      );
    }
    return eps;
  }, [episodes, activeRangeIdx, ranges, epSearchQuery]);

  // Auto-jump to correct range based on current episode
  useEffect(() => {
    if (!currentEp) return;
    const idx = ranges.findIndex(r => currentEp.episodeNumber >= r.start && currentEp.episodeNumber <= r.end);
    if (idx >= 0 && idx !== activeRangeIdx) setActiveRangeIdx(idx);
  }, [currentEp, ranges]);

  // Next/prev episode
  useEffect(() => {
    if (!currentEp || !episodes.length) return;
    const idx = episodes.findIndex(e => e.id === currentEp.id);
    setNextEp(idx < episodes.length - 1 ? episodes[idx + 1] : null);
    setPrevEp(idx > 0 ? episodes[idx - 1] : null);
  }, [currentEp, episodes]);

  // Fetch watch history for episode progress indicators
  useEffect(() => {
    if (!isAuthenticated || !user || episodes.length === 0) return;
    let cancelled = false;
    fetch('/api/history', { headers: { 'X-User-Id': user.id } })
      .then(r => r.json())
      .then(data => {
        if (cancelled) return;
        const map = new Map<string, { progress: number; completed: boolean; duration: number }>();
        for (const h of data) {
          if (h.episodeId) {
            map.set(h.episodeId, {
              progress: h.progress || 0,
              completed: h.completed || false,
              duration: h.episode?.duration || 0,
            });
          }
        }
        setWatchProgress(map);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [isAuthenticated, user, episodes.length]);

  // Check watchlist status
  useEffect(() => {
    if (!isAuthenticated || !user || !anime) return;
    let cancelled = false;
    fetch('/api/watchlist', { headers: { 'X-User-Id': user.id } })
      .then(r => r.json())
      .then(data => {
        if (cancelled) return;
        const entry = data.find((w: { animeId: string }) => w.animeId === anime.id);
        setWatchlistStatus(entry?.status || null);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [isAuthenticated, user, anime]);

  // Fetch anime data
  useEffect(() => {
    if (!route.id) return;
    setLoading(true);
    Promise.all([
      fetch(`/api/anime/${route.id}`).then(r => r.json()),
      fetch(`/api/anime/${route.id}/episodes`).then(r => r.json()),
    ]).then(([animeData, epData]) => {
      setAnime(animeData);
      setEpisodes(epData || []);
      const epNum = parseInt(route.episodeNumber || '1');
      const ep = (epData || []).find((e: Episode) => e.episodeNumber === epNum) || (epData || [])[0];
      if (ep) {
        setCurrentEp(ep);
        setServers(ep.videoServers || []);
        setActiveServer((ep.videoServers || []).find(s => s.isPrimary) || (ep.videoServers || [])[0] || null);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [route.id, route.episodeNumber]);

  // Load video source
  useEffect(() => {
    if (!activeServer || !videoRef.current) return;
    setServerFailed(false);

    const video = videoRef.current;
    if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; }

    if (activeServer.type === 'embed') {
      return;
    }

    if (activeServer.type === 'hls' && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
      });
      hls.loadSource(activeServer.url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setServerFailed(true);
          const idx = servers.findIndex(s => s.id === activeServer.id);
          if (idx < servers.length - 1) {
            setActiveServer(servers[idx + 1]);
          }
        }
      });
      hlsRef.current = hls;
    } else if (activeServer.type === 'mp4' || video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = activeServer.url;
      video.play().catch(() => {});
    }
  }, [activeServer, servers]);

  // Resume playback
  useEffect(() => {
    if (!currentEp || !isAuthenticated || !user) return;
    fetch('/api/history', { headers: { 'X-User-Id': user.id } })
      .then(r => r.json())
      .then(data => {
        const entry = data.find((h: { episodeId: string }) => h.episodeId === currentEp.id);
        if (entry && entry.progress > 0 && videoRef.current) {
          videoRef.current.currentTime = entry.progress;
        }
      }).catch(() => {});
  }, [currentEp, isAuthenticated, user]);

  // Save progress periodically
  const saveProgress = useCallback(() => {
    if (!videoRef.current || !currentEp || !isAuthenticated || !user) return;
    const progress = videoRef.current.currentTime;
    const dur = videoRef.current.duration || 0;
    const completed = dur > 0 && progress >= dur - 5;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-User-Id': user.id },
        body: JSON.stringify({ episodeId: currentEp.id, progress, completed }),
      }).catch(() => {});
    }, 2000);
  }, [currentEp, isAuthenticated, user]);

  // Navigation functions
  const playNext = useCallback(() => {
    if (!currentEp || !episodes.length) return;
    const idx = episodes.findIndex(e => e.id === currentEp.id);
    if (idx < episodes.length - 1) {
      const next = episodes[idx + 1];
      navigate({ page: 'watch', id: route.id, episodeNumber: String(next.episodeNumber) });
    }
  }, [currentEp, episodes, route.id, navigate]);

  const playPrev = useCallback(() => {
    if (!currentEp || !episodes.length) return;
    const idx = episodes.findIndex(e => e.id === currentEp.id);
    if (idx > 0) {
      const prev = episodes[idx - 1];
      navigate({ page: 'watch', id: route.id, episodeNumber: String(prev.episodeNumber) });
    }
  }, [currentEp, episodes, route.id, navigate]);

  // Auto-next episode with countdown
  const handleVideoEnded = useCallback(() => {
    if (player.autoNext) {
      if (!currentEp || !episodes.length) return;
      const idx = episodes.findIndex(e => e.id === currentEp.id);
      if (idx < episodes.length - 1) {
        setAutoNextCountdown(3);
        if (autoNextTimerRef.current) clearInterval(autoNextTimerRef.current);
        autoNextTimerRef.current = setInterval(() => {
          setAutoNextCountdown(prev => {
            if (prev === null || prev <= 1) {
              if (autoNextTimerRef.current) clearInterval(autoNextTimerRef.current);
              playNext();
              return null;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } else {
      playNext();
    }
  }, [player.autoNext, currentEp, episodes, playNext]);

  // Cleanup auto-next timer
  useEffect(() => {
    return () => {
      if (autoNextTimerRef.current) clearInterval(autoNextTimerRef.current);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  // Time update
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const t = videoRef.current.currentTime;
    const d = videoRef.current.duration || 0;
    setCurrentTime(t);
    setDuration(d);
    saveProgress();
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const v = videoRef.current;
      if (!v) return;

      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          v.paused ? v.play().catch(() => {}) : v.pause();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          v.currentTime = Math.max(0, v.currentTime - 10);
          break;
        case 'ArrowRight':
          e.preventDefault();
          v.currentTime = Math.min(v.duration || 0, v.currentTime + 10);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setVolume(vol => { const nv = Math.min(1, vol + 0.1); v.volume = nv; return nv; });
          break;
        case 'ArrowDown':
          e.preventDefault();
          setVolume(vol => { const nv = Math.max(0, vol - 0.1); v.volume = nv; return nv; });
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
          e.preventDefault();
          setIsMuted(m => { v.muted = !m; return !m; });
          break;
        case 'n':
          e.preventDefault();
          playNext();
          break;
        case 'p':
          e.preventDefault();
          playPrev();
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [playNext, playPrev, toggleFullscreen, isMuted]);

  // Auto-hide controls
  useEffect(() => {
    let timer: NodeJS.Timeout;
    const show = () => { setShowControls(true); clearTimeout(timer); timer = setTimeout(() => { if (!videoRef.current?.paused) setShowControls(false); }, 3000); };
    document.addEventListener('mousemove', show);
    document.addEventListener('touchstart', show);
    return () => { clearTimeout(timer); document.removeEventListener('mousemove', show); document.removeEventListener('touchstart', show); };
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const togglePiP = async () => {
    if (!videoRef.current) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPiP(false);
      } else {
        await videoRef.current.requestPictureInPicture();
        setIsPiP(true);
      }
    } catch { /* PiP not supported */ }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current || !videoRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    videoRef.current.currentTime = x * (videoRef.current.duration || 0);
  };

  const handleProgressHover = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHoverTime(x * (duration || 0));
    setHoverX(e.clientX - rect.left);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const handleWatchlist = async (status: string) => {
    if (!isAuthenticated || !user || !anime) { navigate({ page: 'login' }); return; }
    try {
      if (watchlistStatus === status) {
        await fetch('/api/watchlist', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json', 'X-User-Id': user.id },
          body: JSON.stringify({ animeId: anime.id, status }),
        });
        setWatchlistStatus(null);
        toast.success('Removed from watchlist');
      } else {
        await fetch('/api/watchlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-User-Id': user.id },
          body: JSON.stringify({ animeId: anime.id, status: 'watching' }),
        });
        setWatchlistStatus('watching');
        toast.success('Added to watchlist');
      }
    } catch {
      toast.error('Failed to update watchlist');
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const currentEpIndex = currentEp ? episodes.findIndex(e => e.id === currentEp.id) : -1;
  const isFirstEpisode = currentEpIndex <= 0;
  const isLastEpisode = currentEpIndex >= episodes.length - 1;
  const theaterSidebarVisible = isTheater ? theaterEpisodesVisible : showEpisodes;
  const genreList = anime?.genres ? anime.genres.split(',').map(g => g.trim()).filter(Boolean) : [];

  // ========== Loading State ==========
  if (loading) {
    return (
      <div className={`min-h-screen pt-16 bg-black flex items-center justify-center ${isTheater ? 'theater-mode' : ''}`}>
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </div>
    );
  }

  // ========== Not Found ==========
  if (!anime || !currentEp) {
    return (
      <div className="min-h-screen pt-16 bg-black flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-surface-3 flex items-center justify-center mx-auto">
            <Film className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-lg text-foreground">Episode not found</p>
          <Button variant="outline" onClick={() => navigate({ page: 'anime', id: route.id })} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Anime
          </Button>
        </div>
      </div>
    );
  }

  // ========== Embed Player ==========
  if (activeServer?.type === 'embed') {
    return (
      <div className={`min-h-screen pt-16 ${isTheater ? 'theater-mode' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-3">
            <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 gap-2" onClick={goBack}>
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
            <h1 className="text-white font-medium truncate">{anime.title} - Ep {currentEp.episodeNumber}</h1>
          </div>
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            {servers.map(s => (
              <Button
                key={s.id}
                size="sm"
                variant={s.id === activeServer.id ? 'default' : 'outline'}
                onClick={() => setActiveServer(s)}
                className="text-xs"
              >
                <Server className="w-3 h-3 mr-1" />{s.label}
              </Button>
            ))}
          </div>
          <div className="aspect-video bg-black rounded-lg overflow-hidden border border-border">
            <iframe src={activeServer.url} className="w-full h-full" allowFullScreen allow="autoplay; encrypted-media" />
          </div>
        </div>
      </div>
    );
  }

  // ========== Main Watch Page ==========
  return (
    <div className={`min-h-screen pt-16 ${isTheater ? 'theater-mode' : ''}`}>
      <div className="max-w-[1600px] mx-auto">
        {/* ===== TOP BAR ===== */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/40">
          <div className="flex items-center gap-3 min-w-0">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-1.5 shrink-0 h-8" onClick={goBack}>
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">Back</span>
            </Button>
            <Separator orientation="vertical" className="h-4 hidden sm:block" />
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate leading-tight">{anime.title}</p>
              <p className="text-[11px] text-muted-foreground truncate leading-tight mt-0.5">
                Episode {currentEp.episodeNumber}{currentEp.title ? ` · ${currentEp.title}` : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {isTheater && !theaterEpisodesVisible && (
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground h-8 w-8 p-0" onClick={() => setTheaterEpisodesVisible(true)} title="Show Episodes">
                <PanelRightOpen className="w-4 h-4" />
              </Button>
            )}
            <Button variant="ghost" size="sm" className={`h-8 w-8 p-0 ${isTheater ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`} onClick={() => setIsTheater(!isTheater)} title="Theater Mode">
              <Monitor className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex">
          {/* ===== MAIN CONTENT COLUMN ===== */}
          <div className="flex-1 min-w-0">
            {/* ===== VIDEO PLAYER ===== */}
            <div
              ref={containerRef}
              className={`relative bg-black aspect-video group cursor-pointer ${isTheater ? 'theater-vignette' : ''}`}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('[data-controls]')) return;
                videoRef.current?.paused ? videoRef.current?.play().catch(() => {}) : videoRef.current?.pause();
              }}
              onMouseMove={() => setShowControls(true)}
            >
              <video
                ref={videoRef}
                className="w-full h-full object-contain"
                onTimeUpdate={handleTimeUpdate}
                onPlay={() => { setShowControls(true); setIsPlaying(true); }}
                onPause={() => { setShowControls(true); setIsPlaying(false); }}
                onEnded={handleVideoEnded}
                onVolumeChange={() => {}}
                playsInline
              />

              {/* Server failed overlay */}
              {serverFailed && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80">
                  <Server className="w-10 h-10 text-destructive mb-3" />
                  <p className="text-white font-medium mb-1">Server Failed</p>
                  <p className="text-sm text-white/60 mb-3">Switching to next available server...</p>
                </div>
              )}

              {/* Countdown overlay for auto-next */}
              <AnimatePresence>
                {autoNextCountdown !== null && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/70 backdrop-blur-md"
                    data-controls
                  >
                    <p className="text-white/70 text-sm mb-1 tracking-wide uppercase font-medium">Next Episode In</p>
                    <p className="text-7xl font-black bg-gradient-to-r from-primary to-pink-500 bg-clip-text text-transparent mb-4">{autoNextCountdown}</p>
                    <Button variant="ghost" size="sm" className="text-white/50 hover:text-white hover:bg-white/10" onClick={(e) => { e.stopPropagation(); if (autoNextTimerRef.current) clearInterval(autoNextTimerRef.current); setAutoNextCountdown(null); }}>
                      <X className="w-4 h-4 mr-1" /> Cancel
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Controls Overlay */}
              <AnimatePresence>
                {showControls && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/40 flex flex-col justify-between player-controls-bar"
                    data-controls
                    onMouseLeave={() => { if (videoRef.current && !videoRef.current.paused) setShowControls(false); }}
                  >
                    {/* Top bar */}
                    <div className="p-3 sm:p-4 flex items-center justify-between">
                      <span className="text-white text-xs sm:text-sm font-medium truncate pr-4">
                        {anime.title} · Ep {currentEp.episodeNumber}
                      </span>
                      {isTheater && (
                        <button onClick={(e) => { e.stopPropagation(); setIsTheater(false); }} className="flex items-center gap-1.5 text-xs text-white/70 hover:text-white bg-white/10 px-3 py-1.5 rounded-md transition-colors">
                          <X className="w-3.5 h-3.5" /> Exit Theater
                        </button>
                      )}
                    </div>

                    {/* Center controls */}
                    <div className="flex items-center justify-center gap-6 sm:gap-10">
                      <button onClick={(e) => { e.stopPropagation(); playPrev(); }} className="text-white/70 hover:text-white transition-colors" disabled={isFirstEpisode}>
                        <SkipBack className="w-7 h-7 sm:w-8 sm:h-8" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); videoRef.current?.paused ? videoRef.current?.play().catch(() => {}) : videoRef.current?.pause(); }}
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center hover:bg-white/25 transition-all hover:scale-105 border border-white/10"
                      >
                        {isPlaying ? <Pause className="w-7 h-7 sm:w-8 sm:h-8 text-white" /> : <Play className="w-7 h-7 sm:w-8 sm:h-8 text-white fill-white ml-0.5" />}
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); playNext(); }} className="text-white/70 hover:text-white transition-colors" disabled={isLastEpisode}>
                        <SkipForward className="w-7 h-7 sm:w-8 sm:h-8" />
                      </button>
                    </div>

                    {/* Bottom controls */}
                    <div className="p-3 sm:p-4 space-y-2.5 controls-bar-styling" data-controls>
                      {/* Progress bar */}
                      <div
                        ref={progressRef}
                        className="relative h-1 bg-white/20 rounded-full cursor-pointer group/progress hover:h-2.5 transition-all"
                        onClick={(e) => { e.stopPropagation(); handleProgressClick(e); }}
                        onMouseMove={(e) => { e.stopPropagation(); handleProgressHover(e); }}
                        onMouseLeave={() => setHoverTime(null)}
                      >
                        <div className="h-full bg-gradient-to-r from-primary to-pink-500 rounded-full relative" style={{ width: `${progress}%` }}>
                          <div className="progress-thumb absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-lg opacity-0 group-hover/progress:opacity-100 transition-opacity" />
                        </div>
                        {hoverTime !== null && (
                          <div className="absolute -top-8 bg-black/90 text-white text-xs px-2 py-1 rounded-md border border-white/10" style={{ left: hoverX, transform: 'translateX(-50%)' }}>
                            {formatTime(hoverTime)}
                          </div>
                        )}
                      </div>

                      {/* Bottom bar */}
                      <div className="flex items-center justify-between text-white text-sm">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <button onClick={(e) => { e.stopPropagation(); videoRef.current?.paused ? videoRef.current?.play().catch(() => {}) : videoRef.current?.pause(); }}>
                            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); playPrev(); }} className="hidden sm:block" disabled={isFirstEpisode}><SkipBack className="w-4 h-4 text-white/70" /></button>
                          <button onClick={(e) => { e.stopPropagation(); playNext(); }} className="hidden sm:block" disabled={isLastEpisode}><SkipForward className="w-4 h-4 text-white/70" /></button>

                          <div className="flex items-center gap-1.5 ml-1">
                            <button onClick={(e) => { e.stopPropagation(); setIsMuted(!isMuted); if (videoRef.current) videoRef.current.muted = !isMuted; }}>
                              {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                            </button>
                            <div className="hidden sm:block">
                              <Slider
                                value={[isMuted ? 0 : volume * 100]}
                                max={100}
                                step={1}
                                className="w-20 volume-slider"
                                onValueChange={(v) => {
                                  const vol = v[0] / 100;
                                  setVolume(vol);
                                  if (videoRef.current) { videoRef.current.volume = vol; videoRef.current.muted = false; }
                                  setIsMuted(false);
                                }}
                              />
                            </div>
                          </div>

                          <span className="text-[11px] text-white/60 ml-1 tabular-nums hidden sm:inline">
                            {formatTime(currentTime)} / {formatTime(duration)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 sm:gap-2">
                          <button onClick={(e) => { e.stopPropagation(); player.setAutoNext(!player.autoNext); }} className={`flex items-center gap-1 transition-colors p-1.5 rounded-md ${player.autoNext ? 'text-primary bg-primary/10' : 'text-white/50 hover:text-white'}`} title={player.autoNext ? 'Auto Next: ON' : 'Auto Next: OFF'}>
                            <Repeat className={`w-3.5 h-3.5 ${player.autoNext ? 'fill-primary' : ''}`} />
                            <span className="text-[11px] hidden md:inline">Auto</span>
                          </button>

                          <div className="relative">
                            <button onClick={(e) => { e.stopPropagation(); setShowSettings(!showSettings); }} className="flex items-center gap-1 p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors">
                              <Gauge className="w-3.5 h-3.5" />
                              <span className="text-[11px] hidden sm:inline">{playbackSpeed}x</span>
                            </button>
                            {showSettings && (
                              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="absolute bottom-full right-0 mb-2 bg-[#1a1a2e] border border-border rounded-lg p-2 min-w-[140px] shadow-xl" onClick={(e) => e.stopPropagation()}>
                                <p className="text-[10px] text-muted-foreground mb-1.5 px-2 uppercase tracking-wider font-semibold">Playback Speed</p>
                                {[0.5, 0.75, 1, 1.25, 1.5, 2].map(s => (
                                  <button key={s} onClick={() => { setPlaybackSpeed(s); if (videoRef.current) videoRef.current.playbackRate = s; setShowSettings(false); }} className={`w-full text-left px-2 py-1.5 text-xs rounded-md hover:bg-surface-3 transition-colors ${playbackSpeed === s ? 'text-primary bg-primary/10 font-medium' : 'text-muted-foreground'}`}>
                                    {s}x {playbackSpeed === s && '✓'}
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </div>

                          <button onClick={(e) => { e.stopPropagation(); togglePiP(); }} className="p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors" title="Picture in Picture">
                            <PictureInPicture2 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }} className="p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors">
                            {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ===== EPISODE INFO BAR (below player) ===== */}
            <div className="px-4 py-4 border-b border-border/30 bg-[var(--card)]">
              {/* Episode Title + Meta */}
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <Badge variant="secondary" className="text-[10px] font-bold bg-primary/15 text-primary border-primary/20 hover:bg-primary/20">EP {currentEp.episodeNumber}</Badge>
                    {currentEp.airedDate && (
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />{new Date(currentEp.airedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    )}
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />{Math.floor(currentEp.duration / 60)} min
                    </span>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Eye className="w-3 h-3" />{(anime.views || 0).toLocaleString()} views
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold leading-tight">{currentEp.title || `Episode ${currentEp.episodeNumber}`}</h2>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1.5 shrink-0 mt-1">
                  {/* Mobile episodes toggle */}
                  <Sheet open={mobileEpisodesOpen} onOpenChange={setMobileEpisodesOpen}>
                    <SheetTrigger asChild>
                      <Button variant="outline" size="sm" className="lg:hidden gap-1.5 h-8 text-xs border-border/60">
                        <List className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Episodes</span>
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[70vh] rounded-t-2xl bg-[#0d0d18] border-border p-0">
                      <MobileEpisodeList
                        episodes={episodes}
                        filteredEpisodes={filteredEpisodes}
                        currentEp={currentEp}
                        animeId={route.id}
                        watchProgress={watchProgress}
                        epSearchQuery={epSearchQuery}
                        setEpSearchQuery={setEpSearchQuery}
                        ranges={ranges}
                        activeRangeIdx={activeRangeIdx}
                        setActiveRangeIdx={setActiveRangeIdx}
                        navigate={navigate}
                        onClose={() => setMobileEpisodesOpen(false)}
                      />
                    </SheetContent>
                  </Sheet>

                  <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs border-border/60" onClick={() => handleWatchlist('watching')}>
                    {watchlistStatus ? <BookmarkCheck className="w-3.5 h-3.5 text-primary" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{watchlistStatus ? 'In List' : 'Watchlist'}</span>
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs border-border/60" onClick={handleShare}>
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Share</span>
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs border-border/60 text-muted-foreground hover:text-destructive" onClick={() => setShowReport(true)}>
                    <Flag className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* Server Selector */}
              {servers.length > 1 && (
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                  <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider flex items-center gap-1">
                    <Server className="w-3 h-3" />Server
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {servers.map((s, i) => (
                      <button
                        key={s.id}
                        onClick={() => setActiveServer(s)}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                          s.id === activeServer?.id
                            ? 'bg-primary text-primary-foreground shadow-[0_0_12px_rgba(139,92,246,0.3)]'
                            : 'bg-surface-3 text-muted-foreground hover:bg-surface-2 hover:text-foreground border border-border/40'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  {activeServer?.quality && (
                    <Badge variant="outline" className="text-[10px] border-border/40 text-muted-foreground ml-auto">
                      {activeServer.quality}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {/* ===== EPISODE NAVIGATION (Prev / Next Cards) ===== */}
            {!isTheater && (
              <div className="px-4 py-4 border-b border-border/30">
                <div className="grid grid-cols-2 gap-3">
                  {prevEp ? (
                    <button onClick={playPrev} className="group flex items-center gap-3 p-3 rounded-lg bg-surface-2 hover:bg-surface-3 border border-border/30 hover:border-primary/30 transition-all text-left">
                      <div className="w-20 h-12 rounded bg-surface-3 overflow-hidden shrink-0 relative">
                        {prevEp.thumbnailUrl && <img src={prevEp.thumbnailUrl} alt="" className="w-full h-full object-cover" />}
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <ChevronLeft className="w-5 h-5 text-white" />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Previous</p>
                        <p className="text-xs font-semibold truncate mt-0.5 group-hover:text-primary transition-colors">Ep {prevEp.episodeNumber}</p>
                        {prevEp.title && <p className="text-[10px] text-muted-foreground truncate mt-0.5">{prevEp.title}</p>}
                      </div>
                    </button>
                  ) : (
                    <div className="flex items-center justify-center p-3 rounded-lg bg-surface-2/50 border border-border/20">
                      <p className="text-xs text-muted-foreground/50">No previous episode</p>
                    </div>
                  )}

                  {nextEp ? (
                    <button onClick={playNext} className="group flex items-center gap-3 p-3 rounded-lg bg-surface-2 hover:bg-surface-3 border border-border/30 hover:border-primary/30 transition-all text-right">
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Next</p>
                        <p className="text-xs font-semibold truncate mt-0.5 group-hover:text-primary transition-colors">Ep {nextEp.episodeNumber}</p>
                        {nextEp.title && <p className="text-[10px] text-muted-foreground truncate mt-0.5">{nextEp.title}</p>}
                      </div>
                      <div className="w-20 h-12 rounded bg-surface-3 overflow-hidden shrink-0 relative">
                        {nextEp.thumbnailUrl && <img src={nextEp.thumbnailUrl} alt="" className="w-full h-full object-cover" />}
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <ChevronRight className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div className="flex items-center justify-center p-3 rounded-lg bg-surface-2/50 border border-border/20">
                      <p className="text-xs text-muted-foreground/50">You&apos;re caught up!</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ===== ANIME INFO SECTION ===== */}
            {!isTheater && (
              <div className="px-4 py-5 border-b border-border/30">
                <div className="flex gap-4">
                  {/* Poster */}
                  <div className="hidden sm:block shrink-0">
                    <div className="w-[120px] h-[170px] rounded-lg overflow-hidden border border-border/40 shadow-lg shadow-black/30">
                      <img src={anime.posterUrl} alt={anime.title} className="w-full h-full object-cover" />
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold mb-2">{anime.title}</h3>
                    {anime.titleJapanese && (
                      <p className="text-xs text-muted-foreground mb-2">{anime.titleJapanese}</p>
                    )}

                    {/* Meta row */}
                    <div className="flex items-center gap-3 flex-wrap mb-3">
                      {anime.rating > 0 && (
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          <span className="text-xs font-semibold">{anime.rating?.toFixed(1)}</span>
                          <span className="text-[10px] text-muted-foreground">({(anime.ratingCount || 0).toLocaleString()})</span>
                        </div>
                      )}
                      {anime.type && (
                        <Badge variant="outline" className="text-[10px] border-border/50 h-5">{anime.type}</Badge>
                      )}
                      {anime.studio && (
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" />{anime.studio}</span>
                      )}
                      {anime.year > 0 && (
                        <span className="text-[11px] text-muted-foreground">{anime.year}</span>
                      )}
                      {anime.status && (
                        <Badge variant="secondary" className="text-[10px] h-5">{anime.status}</Badge>
                      )}
                    </div>

                    {/* Genres */}
                    {genreList.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap mb-3">
                        {genreList.slice(0, 6).map(g => (
                          <button
                            key={g}
                            onClick={(e) => { e.stopPropagation(); navigate({ page: 'browse', tab: g }); }}
                            className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-surface-3 text-muted-foreground hover:bg-primary/15 hover:text-primary border border-border/30 transition-colors"
                          >
                            {g}
                          </button>
                        ))}
                        {genreList.length > 6 && (
                          <span className="text-[10px] text-muted-foreground">+{genreList.length - 6} more</span>
                        )}
                      </div>
                    )}

                    {/* Synopsis */}
                    {anime.synopsis && (
                      <div>
                        <p className={`text-xs text-muted-foreground leading-relaxed ${!showDescription && 'line-clamp-2'}`}>
                          {anime.synopsis}
                        </p>
                        {anime.synopsis.length > 150 && (
                          <button onClick={() => setShowDescription(!showDescription)} className="text-[11px] text-primary hover:underline mt-1 font-medium">
                            {showDescription ? 'Show less' : 'Read more'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ===== COMMENTS SECTION ===== */}
            {!isTheater && (
              <div className="px-4 py-5">
                <div className="flex items-center gap-2 mb-4">
                  <MessageCircle className="w-4 h-4 text-primary" />
                  <h3 className="text-sm font-bold">Episode Discussion</h3>
                </div>
                <CommentSection animeId={anime.id} episodeId={currentEp.id} />
              </div>
            )}
          </div>

          {/* ===== EPISODE LIST SIDEBAR (Desktop) ===== */}
          {theaterSidebarVisible && (
            <div className={`${isTheater ? 'w-72 shrink-0 lg:block' : 'w-80 shrink-0 hidden lg:block'} border-l border-border/30`}>
              <div className="sticky top-[7.5rem]">
                {/* Sidebar header */}
                <div className="p-3 border-b border-border/40 bg-[var(--card)]">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-sm flex items-center gap-2">
                      <List className="w-3.5 h-3.5 text-primary" />
                      Episodes
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="secondary" className="text-[10px] font-semibold h-5">{episodes.length}</Badge>
                      {isTheater && (
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground" onClick={() => setTheaterEpisodesVisible(false)}>
                          <PanelRightClose className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search episodes..."
                      value={epSearchQuery}
                      onChange={e => setEpSearchQuery(e.target.value)}
                      className="w-full h-8 pl-8 pr-3 rounded-md bg-surface-2 border border-border/40 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 transition-colors"
                    />
                  </div>
                </div>

                {/* Range pagination (for 100+ episodes) */}
                {ranges.length > 1 && (
                  <div className="px-3 py-2 border-b border-border/30 bg-surface-1/50">
                    <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                      {ranges.map((r, i) => {
                        const hasEps = episodes.some(e => e.episodeNumber >= r.start && e.episodeNumber <= r.end);
                        return (
                          <button
                            key={i}
                            onClick={() => setActiveRangeIdx(i)}
                            disabled={!hasEps}
                            className={`px-2.5 py-1 rounded text-[10px] font-semibold whitespace-nowrap transition-colors ${
                              i === activeRangeIdx
                                ? 'bg-primary text-primary-foreground'
                                : hasEps
                                  ? 'bg-surface-3 text-muted-foreground hover:bg-surface-2 hover:text-foreground'
                                  : 'bg-surface-3/50 text-muted-foreground/30 cursor-not-allowed'
                            }`}
                          >
                            {r.start}-{r.end}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Episode list */}
                <ScrollArea className="h-[calc(100vh-14rem)]">
                  <div className="relative">
                    {currentEp && (
                      <div className="px-3 pt-2.5 pb-1">
                        <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-primary/70">Now Playing</span>
                      </div>
                    )}
                    {filteredEpisodes.map(ep => {
                      const isActive = ep.id === currentEp?.id;
                      const hist = watchProgress.get(ep.id);
                      const progressPct = hist && hist.duration > 0
                        ? Math.min(100, (hist.progress / hist.duration) * 100)
                        : hist && hist.completed ? 100 : 0;
                      return (
                        <button
                          key={ep.id}
                          onClick={() => navigate({ page: 'watch', id: route.id, episodeNumber: String(ep.episodeNumber) })}
                          className={`episode-item w-full text-left p-3 flex items-center gap-3 border-b border-border/20 relative ${isActive ? 'active' : ''}`}
                          style={isActive ? { borderLeftColor: 'var(--neon-purple)', background: 'rgba(139, 92, 246, 0.08)', boxShadow: 'inset 3px 0 10px -3px rgba(139, 92, 246, 0.35)' } : undefined}
                        >
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold transition-colors ${
                            isActive
                              ? 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-[0_0_14px_rgba(139,92,246,0.4)]'
                              : hist?.completed
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                                : 'bg-surface-3 text-muted-foreground hover:bg-surface-2'
                          }`}>
                            {hist?.completed ? <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg> : ep.episodeNumber}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs truncate leading-tight ${isActive ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground'}`}>
                              {ep.title || `Episode ${ep.episodeNumber}`}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] text-muted-foreground/70">{Math.floor(ep.duration / 60)}m</span>
                              {(ep.videoServers?.length || 0) > 0 && (
                                <span className="text-[10px] text-muted-foreground/50">{ep.videoServers?.length} server{(ep.videoServers?.length || 0) > 1 ? 's' : ''}</span>
                              )}
                            </div>
                            {hist && !hist.completed && progressPct > 0 && (
                              <div className="mt-1.5 h-0.5 bg-surface-3 rounded-full overflow-hidden max-w-[100px]">
                                <div className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all" style={{ width: `${progressPct}%` }} />
                              </div>
                            )}
                          </div>
                          {isActive && (
                            <div className="shrink-0 flex items-center gap-1">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
                              </span>
                            </div>
                          )}
                        </button>
                      );
                    })}
                    {filteredEpisodes.length === 0 && (
                      <div className="py-8 text-center">
                        <p className="text-xs text-muted-foreground">No episodes found</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}
        </div>
      </div>

      <VideoReportDialog
        open={showReport}
        onOpenChange={setShowReport}
        animeTitle={anime?.title || ''}
        episodeNumber={currentEp?.episodeNumber || 0}
        serverName={activeServer?.label || ''}
        animeId={anime?.id || ''}
      />
    </div>
  );
}

// ========== Mobile Episode List Component ==========
function MobileEpisodeList({
  episodes,
  filteredEpisodes,
  currentEp,
  animeId,
  watchProgress,
  epSearchQuery,
  setEpSearchQuery,
  ranges,
  activeRangeIdx,
  setActiveRangeIdx,
  navigate,
  onClose,
}: {
  episodes: Episode[];
  filteredEpisodes: Episode[];
  currentEp: Episode;
  animeId: string;
  watchProgress: Map<string, { progress: number; completed: boolean; duration: number }>;
  epSearchQuery: string;
  setEpSearchQuery: (q: string) => void;
  ranges: { start: number; end: number }[];
  activeRangeIdx: number;
  setActiveRangeIdx: (i: number) => void;
  navigate: (r: { page: string; id: string; episodeNumber: string }) => void;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col h-full">
      <SheetHeader className="px-4 pt-4 pb-3 border-b border-border/40 space-y-0">
        <SheetTitle className="text-sm font-bold flex items-center gap-2">
          <List className="w-4 h-4 text-primary" />
          Episodes
          <Badge variant="secondary" className="text-[10px] h-5 ml-auto">{episodes.length}</Badge>
        </SheetTitle>
      </SheetHeader>

      {/* Search */}
      <div className="px-4 py-2.5 border-b border-border/30">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search episodes..."
            value={epSearchQuery}
            onChange={e => setEpSearchQuery(e.target.value)}
            className="w-full h-9 pl-8 pr-3 rounded-lg bg-surface-2 border border-border/40 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary/50 transition-colors"
          />
        </div>
      </div>

      {/* Range pagination */}
      {ranges.length > 1 && (
        <div className="px-4 py-2 border-b border-border/30">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {ranges.map((r, i) => {
              const hasEps = episodes.some(e => e.episodeNumber >= r.start && e.episodeNumber <= r.end);
              return (
                <button
                  key={i}
                  onClick={() => setActiveRangeIdx(i)}
                  disabled={!hasEps}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                    i === activeRangeIdx
                      ? 'bg-primary text-primary-foreground'
                      : hasEps
                        ? 'bg-surface-3 text-muted-foreground hover:bg-surface-2'
                        : 'bg-surface-3/50 text-muted-foreground/30 cursor-not-allowed'
                  }`}
                >
                  {r.start}-{r.end}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Episodes */}
      <ScrollArea className="flex-1">
        <div className="divide-y divide-border/20">
          {filteredEpisodes.map(ep => {
            const isActive = ep.id === currentEp?.id;
            const hist = watchProgress.get(ep.id);
            const progressPct = hist && hist.duration > 0
              ? Math.min(100, (hist.progress / hist.duration) * 100)
              : hist && hist.completed ? 100 : 0;
            return (
              <button
                key={ep.id}
                onClick={() => {
                  navigate({ page: 'watch', id: animeId, episodeNumber: String(ep.episodeNumber) });
                  onClose();
                }}
                className={`w-full text-left p-3.5 flex items-center gap-3 transition-colors ${isActive ? 'bg-primary/10' : 'hover:bg-surface-2 active:bg-surface-3'}`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                  isActive
                    ? 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-[0_0_14px_rgba(139,92,246,0.4)]'
                    : hist?.completed
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                      : 'bg-surface-3 text-muted-foreground'
                }`}>
                  {hist?.completed ? <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg> : ep.episodeNumber}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm truncate ${isActive ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground'}`}>
                    {ep.title || `Episode ${ep.episodeNumber}`}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] text-muted-foreground/70">{Math.floor(ep.duration / 60)} min</span>
                    {isActive && <Badge variant="secondary" className="text-[9px] h-4 bg-primary/15 text-primary">Playing</Badge>}
                  </div>
                  {hist && !hist.completed && progressPct > 0 && (
                    <div className="mt-1.5 h-1 bg-surface-3 rounded-full overflow-hidden max-w-[140px]">
                      <div className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full" style={{ width: `${progressPct}%` }} />
                    </div>
                  )}
                </div>
                {isActive && (
                  <div className="shrink-0 w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(139,92,246,0.8)]" />
                )}
              </button>
            );
          })}
          {filteredEpisodes.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-sm text-muted-foreground">No episodes found</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}