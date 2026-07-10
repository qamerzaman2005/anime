'use client';

import { useRouter } from '@/store/router';
import { useAuth } from '@/store/auth';
import { AnimeCard } from '@/components/home/AnimeCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Eye, Clock, Heart, MessageCircle, Film, Star, Download, Edit3, LogOut, CheckCircle, Pause, BookmarkPlus, Trash2, Trophy, Flame, TrendingUp, Activity, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';
import { ActivityFeed } from '@/components/profile/ActivityFeed';
import { Achievements } from '@/components/profile/Achievements';
import { WatchlistImport } from '@/components/profile/WatchlistImport';
import { WatchlistStats } from '@/components/profile/WatchlistStats';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import type { Anime, WatchlistEntry, WatchHistoryEntry } from '@/types';

interface UserStats {
  totalWatched: number;
  totalHours: number;
  totalAnime: number;
  completedAnime: number;
  watchlistCount: number;
  commentsCount: number;
  averageRating: number;
  daysActive: number;
}

const statCards = [
  { key: 'totalWatched' as const, label: 'Episodes Watched', icon: Eye, gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/20' },
  { key: 'totalHours' as const, label: 'Hours Streamed', icon: Clock, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-500/20' },
  { key: 'watchlistCount' as const, label: 'Anime in List', icon: Film, gradient: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/20' },
  { key: 'commentsCount' as const, label: 'Comments Made', icon: MessageCircle, gradient: 'from-rose-500 to-pink-600', shadow: 'shadow-rose-500/20' },
];

export function ProfilePage() {
  const { navigate } = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [watchlistCounts, setWatchlistCounts] = useState<Record<string, number>>({
    watching: 0, completed: 0, plan_to_watch: 0, favorites: 0, on_hold: 0, dropped: 0,
  });
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    fetch('/api/user/stats', { headers: { 'X-User-Id': user.id } })
      .then(r => r.json())
      .then(data => { setStats(data); setStatsLoading(false); })
      .catch(() => setStatsLoading(false));

    fetch('/api/watchlist', { headers: { 'X-User-Id': user.id } })
      .then(r => r.json())
      .then(data => {
        const counts: Record<string, number> = { watching: 0, completed: 0, plan_to_watch: 0, favorites: 0, on_hold: 0, dropped: 0 };
        (data || []).forEach((e: WatchlistEntry) => {
          if (counts[e.status] !== undefined) counts[e.status]++;
        });
        setWatchlistCounts(counts);
      })
      .catch(() => {});
  }, [isAuthenticated, user]);

  const handleExportWatchlist = async () => {
    if (!user) return;
    setExporting(true);
    try {
      const res = await fetch('/api/watchlist', { headers: { 'X-User-Id': user.id } });
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aniverse-watchlist-${user.username}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Watchlist exported successfully!');
    } catch {
      toast.error('Failed to export watchlist');
    } finally {
      setExporting(false);
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-5xl mb-4">🔒</p>
          <p className="text-xl font-medium mb-4">Please sign in to view your profile</p>
          <Button onClick={() => navigate({ page: 'login' })}>Sign In</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Stats Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6"
        >
          {statCards.map((card, i) => {
            const Icon = card.icon;
            const value = stats
              ? card.key === 'totalHours'
                ? stats[card.key].toFixed(1)
                : stats[card.key]
              : '—';
            return (
              <motion.div
                key={card.key}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.4, ease: 'easeOut' }}
              >
                <Card className={`relative overflow-hidden border-border/50 bg-surface-2/80 backdrop-blur-sm ${card.shadow} shadow-lg hover:scale-[1.03] transition-transform duration-300`}>
                  <CardContent className="p-4 md:p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-lg`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${card.gradient} opacity-[0.06] rounded-bl-[60px]`} />
                    </div>
                    {statsLoading ? (
                      <Skeleton className="h-8 w-16 mb-1" />
                    ) : (
                      <motion.p
                        className="text-2xl md:text-3xl font-bold tracking-tight"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 + i * 0.08 }}
                      >
                        {value}
                      </motion.p>
                    )}
                    <p className="text-xs md:text-sm text-muted-foreground font-medium">{card.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Achievements */}
        <Achievements stats={stats} statsLoading={statsLoading} />

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="glass-card rounded-xl overflow-hidden mb-6"
        >
          {/* Gradient banner behind avatar */}
          <div className="h-28 md:h-32 bg-gradient-to-r from-violet-600/30 via-purple-600/20 to-pink-600/30 relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-surface-1/90" />
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(139,92,246,0.4) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(236,72,153,0.3) 0%, transparent 50%)' }} />
          </div>
          <div className="px-6 md:px-8 pb-6 -mt-12 relative">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-4">
              <Avatar className="w-24 h-24 border-4 border-surface-1 shadow-xl shadow-primary/10 ring-2 ring-primary/20">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="text-3xl bg-gradient-to-br from-violet-600 to-pink-600 text-white">{user.username?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 pb-1">
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <h1 className="text-2xl font-bold">{user.username}</h1>
                  <Badge className="capitalize bg-gradient-to-r from-violet-600 to-purple-600 text-white border-0">{user.role}</Badge>
                  {stats && stats.daysActive > 0 && (
                    <Badge variant="outline" className="gap-1 border-amber-500/30 text-amber-400">
                      <Flame className="w-3 h-3" /> {stats.daysActive} days active
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-2">{user.email}</p>
                <p className="text-sm mb-3">{user.bio || 'No bio yet'}</p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Eye className="w-4 h-4" /> <span className="font-medium text-foreground">{user.totalWatched}</span> episodes
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="w-4 h-4" /> <span className="font-medium text-foreground">{user.totalHours.toFixed(1)}</span> hours
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Film className="w-4 h-4" /> Member since {new Date(user.createdAt).toLocaleDateString()}
                  </div>
                  {stats && stats.averageRating > 0 && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Star className="w-4 h-4 text-amber-400" /> <span className="font-medium text-foreground">{stats.averageRating}</span> avg rating
                    </div>
                  )}
                  {stats && stats.completedAnime > 0 && (
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Trophy className="w-4 h-4 text-emerald-400" /> <span className="font-medium text-foreground">{stats.completedAnime}</span> completed
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="outline" size="sm" className="gap-2" onClick={() => navigate({ page: 'settings' })}>
                  <Edit3 className="w-4 h-4" /> Edit
                </Button>
                <div className="flex gap-2">
                  <WatchlistImport />
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 text-primary border-primary/30 hover:bg-primary/10"
                    onClick={handleExportWatchlist}
                    disabled={exporting}
                  >
                    <Download className="w-4 h-4" /> {exporting ? 'Exporting...' : 'Export'}
                  </Button>
                </div>
                <Button variant="outline" size="sm" className="gap-2 text-destructive hover:text-destructive" onClick={() => { logout(); navigate({ page: 'home' }); toast.success('Logged out'); }}>
                  <LogOut className="w-4 h-4" /> Logout
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tabs with counts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <Tabs defaultValue="watching">
            <div className="overflow-x-auto pb-2 -mb-2 scrollbar-thin">
              <TabsList className="bg-surface-2/80 backdrop-blur-sm border border-border/50 inline-flex min-w-max">
                <TabsTrigger value="watching" className="gap-1.5 data-[state=active]:bg-violet-600/20 data-[state=active]:text-violet-400">
                  <Eye className="w-3.5 h-3.5" /> Watching
                  {watchlistCounts.watching > 0 && <Badge variant="secondary" className="ml-1 h-4 min-w-[20px] text-[10px] px-1.5">{watchlistCounts.watching}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="completed" className="gap-1.5 data-[state=active]:bg-emerald-600/20 data-[state=active]:text-emerald-400">
                  <CheckCircle className="w-3.5 h-3.5" /> Completed
                  {watchlistCounts.completed > 0 && <Badge variant="secondary" className="ml-1 h-4 min-w-[20px] text-[10px] px-1.5">{watchlistCounts.completed}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="plan" className="gap-1.5 data-[state=active]:bg-amber-600/20 data-[state=active]:text-amber-400">
                  <BookmarkPlus className="w-3.5 h-3.5" /> Plan to Watch
                  {watchlistCounts.plan_to_watch > 0 && <Badge variant="secondary" className="ml-1 h-4 min-w-[20px] text-[10px] px-1.5">{watchlistCounts.plan_to_watch}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="favorites" className="gap-1.5 data-[state=active]:bg-rose-600/20 data-[state=active]:text-rose-400">
                  <Heart className="w-3.5 h-3.5" /> Favorites
                  {watchlistCounts.favorites > 0 && <Badge variant="secondary" className="ml-1 h-4 min-w-[20px] text-[10px] px-1.5">{watchlistCounts.favorites}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="onhold" className="gap-1.5 data-[state=active]:bg-sky-600/20 data-[state=active]:text-sky-400">
                  <Pause className="w-3.5 h-3.5" /> On Hold
                  {watchlistCounts.on_hold > 0 && <Badge variant="secondary" className="ml-1 h-4 min-w-[20px] text-[10px] px-1.5">{watchlistCounts.on_hold}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="dropped" className="gap-1.5 data-[state=active]:bg-red-600/20 data-[state=active]:text-red-400">
                  <Trash2 className="w-3.5 h-3.5" /> Dropped
                  {watchlistCounts.dropped > 0 && <Badge variant="secondary" className="ml-1 h-4 min-w-[20px] text-[10px] px-1.5">{watchlistCounts.dropped}</Badge>}
                </TabsTrigger>
                <TabsTrigger value="stats" className="gap-1.5 data-[state=active]:bg-pink-600/20 data-[state=active]:text-pink-400">
                  <BarChart3 className="w-3.5 h-3.5" /> Stats
                </TabsTrigger>
                <TabsTrigger value="activity" className="gap-1.5 data-[state=active]:bg-sky-600/20 data-[state=active]:text-sky-400">
                  <Activity className="w-3.5 h-3.5" /> Activity
                </TabsTrigger>
              </TabsList>
            </div>
            {['watching', 'completed', 'plan_to_watch', 'favorites', 'on_hold', 'dropped'].map(status => (
              <TabsContent key={status} value={status === 'plan_to_watch' ? 'plan' : status}>
                <WatchlistGrid status={status} userId={user.id} />
              </TabsContent>
            ))}
            <TabsContent value="stats">
              <WatchlistStats />
            </TabsContent>
            <TabsContent value="activity">
              <ActivityFeed />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}

function WatchlistGrid({ status, userId }: { status: string; userId: string }) {
  const { navigate } = useRouter();
  const [entries, setEntries] = useState<WatchlistEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/watchlist', { headers: { 'X-User-Id': userId } })
      .then(r => r.json()).then(d => { setEntries(d.filter((e: WatchlistEntry) => e.status === status)); setLoading(false); }).catch(() => setLoading(false));
  }, [status, userId]);

  if (loading) return <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">{[...Array(6)].map((_, i) => <Skeleton key={i} className="aspect-[3/4] rounded-lg" />)}</div>;
  if (entries.length === 0) return <div className="text-center py-12"><p className="text-4xl mb-3">📋</p><p className="text-muted-foreground">No anime here yet</p></div>;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {entries.map((entry, i) => (
        entry.anime ? <AnimeCard key={entry.id} anime={{ ...entry.anime, _watchStatus: entry.status } as Anime & { _watchStatus?: string }} index={i} /> : null
      ))}
    </div>
  );
}

export function SettingsPage() {
  const { navigate } = useRouter();
  const { user, isAuthenticated, setUser, logout } = useAuth();
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [saving, setSaving] = useState(false);

  if (!isAuthenticated || !user) { navigate({ page: 'login' }); return null; }

  const handleSave = async () => {
    setSaving(true);
    // In a real app, this would call an update API
    setUser({ ...user, username, bio, avatar });
    toast.success('Settings saved!');
    setSaving(false);
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-2xl font-bold mb-6">Settings</h1>

        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader><CardTitle className="text-lg">Profile</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 mb-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={avatar} />
                  <AvatarFallback>{username?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">Avatar URL</p>
                  <Input value={avatar} onChange={e => setAvatar(e.target.value)} placeholder="https://..." className="mt-1" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Username</label>
                <Input value={username} onChange={e => setUsername(e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">Bio</label>
                <textarea value={bio} onChange={e => setBio(e.target.value)} className="w-full mt-1 min-h-[80px] rounded-md border border-input bg-surface-2 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Tell us about yourself..." />
              </div>
              <Button onClick={handleSave} disabled={saving} className="bg-gradient-to-r from-primary to-pink-500 text-white">
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader><CardTitle className="text-lg">Playback</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium">Autoplay Next Episode</p><p className="text-xs text-muted-foreground">Automatically play the next episode</p></div>
              </div>
              <div className="flex items-center justify-between">
                <div><p className="text-sm font-medium">Default Quality</p><p className="text-xs text-muted-foreground">Preferred video quality</p></div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-destructive/20">
            <CardHeader><CardTitle className="text-lg text-destructive">Danger Zone</CardTitle></CardHeader>
            <CardContent>
              <Button variant="destructive" onClick={() => { logout(); navigate({ page: 'home' }); toast.success('Logged out'); }}>
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function HistoryPage() {
  const { navigate } = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [history, setHistory] = useState<WatchHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    fetch('/api/history', { headers: { 'X-User-Id': user.id } })
      .then(r => r.json()).then(d => { if (!cancelled) { setHistory(d || []); setLoading(false); } }).catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [isAuthenticated, user]);

  if (!isAuthenticated) {
    return <div className="min-h-screen pt-20 flex items-center justify-center"><div className="text-center"><p className="text-5xl mb-4">🔒</p><Button onClick={() => navigate({ page: 'login' })}>Sign In</Button></div></div>;
  }

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-2xl font-bold mb-6">Watch History</h1>
        {loading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}</div>
        ) : history.length === 0 ? (
          <div className="text-center py-12"><p className="text-4xl mb-3">📺</p><p className="text-muted-foreground">No watch history yet</p></div>
        ) : (
          <div className="space-y-2">
            {history.map((entry, i) => {
              const anime = entry.episode?.anime;
              if (!anime || !entry.episode) return null;
              const prog = entry.episode.duration > 0 ? (entry.progress / entry.episode.duration) * 100 : 0;
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="glass-card glass-card-hover flex items-center gap-4 p-3 cursor-pointer"
                  onClick={() => navigate({ page: 'watch', id: anime.id, episodeNumber: String(entry.episode.episodeNumber) })}
                >
                  <img src={anime.posterUrl} alt="" className="w-12 h-16 object-cover rounded shrink-0" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{anime.title}</p>
                    <p className="text-xs text-muted-foreground">Episode {entry.episode.episodeNumber} · {entry.completed ? '✅ Completed' : `${Math.floor(prog)}% watched`}</p>
                    <div className="watch-progress h-1 mt-1.5 max-w-[200px]">
                      <div className="watch-progress-bar" style={{ width: `${prog}%` }} />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-muted-foreground">{new Date(entry.watchedAt).toLocaleDateString()}</p>
                    <Button variant="ghost" size="sm" className="text-primary text-xs mt-1">Resume</Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}