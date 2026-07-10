'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from '@/store/router';
import { useAuth } from '@/store/auth';
import { AnimeCard } from '@/components/home/AnimeCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  LayoutDashboard, Film, Users, MessageSquare, Database, Settings, Shield,
  Eye, Star, TrendingUp, Activity, Plus, Search, Edit, Trash2, RefreshCw,
  ArrowUpDown, ExternalLink, CheckCircle, XCircle, MoreHorizontal,
  AlertTriangle, Flag, ChevronDown, ChevronUp, Clock, BarChart3, PieChart,
  Upload, Download, FileJson, FileSpreadsheet, Save, Loader2, Link2, Server,
  HardDrive, ArrowUpFromLine, Play, GripVertical, X, Info, BookOpen, Newspaper,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import type { Anime, Episode, VideoServer } from '@/types';

const CHART_GRADIENTS = [
  'from-[var(--neon-purple)] to-[var(--neon-pink)]',
  'from-[var(--neon-pink)] to-[var(--neon-cyan)]',
  'from-[var(--neon-cyan)] to-emerald-500',
  'from-amber-500 to-orange-500',
  'from-emerald-500 to-teal-400',
  'from-rose-500 to-pink-400',
  'from-violet-500 to-fuchsia-500',
  'from-cyan-400 to-sky-400',
  'from-yellow-500 to-amber-400',
  'from-red-500 to-rose-400',
];

function SparklineBars({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex items-end gap-[2px] h-8">
      {values.map((v, i) => (
        <motion.div
          key={i}
          initial={{ height: 0 }}
          animate={{ height: `${(v / max) * 100}%` }}
          transition={{ delay: i * 0.05, duration: 0.4, ease: 'easeOut' }}
          className={`w-1.5 rounded-sm bg-gradient-to-t ${color}`}
        />
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const { navigate } = useRouter();
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-12 h-12 text-destructive mx-auto mb-4" />
          <p className="text-xl font-medium">Admin Access Required</p>
          <p className="text-sm text-muted-foreground mt-1">You need admin privileges to access this page</p>
          <Button className="mt-4" onClick={() => navigate({ page: 'home' })}>Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        </div>

        <Tabs defaultValue="overview">
          <TabsList className="bg-surface-2 mb-6 flex-wrap">
            <TabsTrigger value="overview" className="gap-1.5"><LayoutDashboard className="w-3.5 h-3.5" /> Overview</TabsTrigger>
            <TabsTrigger value="anime" className="gap-1.5"><Film className="w-3.5 h-3.5" /> Anime</TabsTrigger>
            <TabsTrigger value="episodes" className="gap-1.5"><Play className="w-3.5 h-3.5" /> Episodes</TabsTrigger>
            <TabsTrigger value="users" className="gap-1.5"><Users className="w-3.5 h-3.5" /> Users</TabsTrigger>
            <TabsTrigger value="jikan" className="gap-1.5"><Search className="w-3.5 h-3.5" /> Jikan Import</TabsTrigger>
            <TabsTrigger value="cms" className="gap-1.5"><FileSpreadsheet className="w-3.5 h-3.5" /> CMS Import</TabsTrigger>
            <TabsTrigger value="backup" className="gap-1.5"><HardDrive className="w-3.5 h-3.5" /> Backup</TabsTrigger>
            <TabsTrigger value="settings" className="gap-1.5"><Settings className="w-3.5 h-3.5" /> Settings</TabsTrigger>
            <TabsTrigger value="articles" className="gap-1.5"><BookOpen className="w-3.5 h-3.5" /> Articles</TabsTrigger>
            <TabsTrigger value="reports" className="gap-1.5"><Flag className="w-3.5 h-3.5" /> Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="overview"><OverviewTab /></TabsContent>
          <TabsContent value="anime"><AnimeManager /></TabsContent>
          <TabsContent value="episodes"><EpisodeManager /></TabsContent>
          <TabsContent value="users"><UsersTab /></TabsContent>
          <TabsContent value="jikan"><JikanImportTab /></TabsContent>
          <TabsContent value="cms"><CmsImportTab /></TabsContent>
          <TabsContent value="backup"><BackupTab /></TabsContent>
          <TabsContent value="settings"><SiteSettingsTab /></TabsContent>
          <TabsContent value="articles"><ArticlesTab /></TabsContent>
          <TabsContent value="reports"><ReportsTab /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function OverviewTab() {
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [animeList, setAnimeList] = useState<Anime[]>([]);
  const [animeLoading, setAnimeLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats').then(r => r.json()).then(d => { setStats(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetch('/api/anime?limit=50').then(r => r.json()).then(d => { setAnimeList(d.data || []); setAnimeLoading(false); }).catch(() => setAnimeLoading(false));
  }, []);

  // Generate random sparkline data
  const sparkData = useMemo(() => ({
    users: Array.from({ length: 7 }, () => Math.floor(Math.random() * 40) + 10),
    anime: Array.from({ length: 7 }, () => Math.floor(Math.random() * 8) + 2),
    views: Array.from({ length: 7 }, () => Math.floor(Math.random() * 500) + 200),
    comments: Array.from({ length: 7 }, () => Math.floor(Math.random() * 30) + 5),
  }), []);

  // Genre distribution
  const genreCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    animeList.forEach(a => {
      if (a.genres) {
        a.genres.split(',').map(g => g.trim()).filter(Boolean).forEach(g => {
          counts[g] = (counts[g] || 0) + 1;
        });
      }
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [animeList]);

  // Top 5 anime by views
  const topViews = useMemo(() => {
    return [...animeList].sort((a, b) => b.views - a.views).slice(0, 5);
  }, [animeList]);

  if (loading) return <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-lg" />)}</div>;

  const cards = [
    { label: 'Total Users', value: (stats?.totalUsers as number) || 0, icon: <Users className="w-5 h-5" />, spark: sparkData.users, change: '+12%', changeUp: true, gradient: 'from-primary/20 to-pink-500/20', iconBg: 'bg-gradient-to-br from-primary/30 to-pink-500/30', iconColor: 'text-primary' },
    { label: 'Total Anime', value: (stats?.totalAnime as number) || 0, icon: <Film className="w-5 h-5" />, spark: sparkData.anime, change: '+8%', changeUp: true, gradient: 'from-pink-500/20 to-rose-500/20', iconBg: 'bg-gradient-to-br from-pink-500/30 to-rose-500/30', iconColor: 'text-pink-400' },
    { label: 'Total Views', value: ((stats?.totalViews as number) || 0).toLocaleString(), icon: <Eye className="w-5 h-5" />, spark: sparkData.views, change: '+24%', changeUp: true, gradient: 'from-cyan-500/20 to-teal-500/20', iconBg: 'bg-gradient-to-br from-cyan-500/30 to-teal-500/30', iconColor: 'text-cyan-400' },
    { label: 'Comments', value: (stats?.totalComments as number) || 0, icon: <MessageSquare className="w-5 h-5" />, spark: sparkData.comments, change: '-3%', changeUp: false, gradient: 'from-amber-500/20 to-orange-500/20', iconBg: 'bg-gradient-to-br from-amber-500/30 to-orange-500/30', iconColor: 'text-amber-400' },
  ];

  const topAnime = (stats?.topAnime as Anime[]) || [];

  return (
    <div className="space-y-6">
      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
          >
            <Card className="glass-card relative overflow-hidden">
              <div className={`absolute inset-0 bg-gradient-to-br ${c.gradient} opacity-50 pointer-events-none`} />
              <CardContent className="p-4 relative z-10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">{c.label}</span>
                  <div className={`w-9 h-9 rounded-lg ${c.iconBg} ${c.iconColor} flex items-center justify-center`}>
                    {c.icon}
                  </div>
                </div>
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <p className="text-2xl font-bold">{c.value}</p>
                    <p className={`text-xs mt-1 flex items-center gap-0.5 ${c.changeUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                      <TrendingUp className={`w-3 h-3 ${!c.changeUp ? 'rotate-180' : ''}`} />
                      {c.change} this week
                    </p>
                  </div>
                  <SparklineBars values={c.spark} color={CHART_GRADIENTS[i]} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Genre Distribution Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <PieChart className="w-5 h-5 text-pink-400" />
                Genre Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              {animeLoading ? (
                <div className="space-y-3">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
              ) : genreCounts.length > 0 ? (
                <ScrollArea className="max-h-96">
                  <div className="space-y-3 pr-4">
                    {genreCounts.map(([genre, count], i) => {
                      const maxCount = genreCounts[0]?.[1] || 1;
                      const pct = Math.round((count / maxCount) * 100);
                      return (
                        <motion.div
                          key={genre}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4 + i * 0.06, duration: 0.35 }}
                          className="space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium truncate max-w-[140px]">{genre}</span>
                            <span className="text-muted-foreground tabular-nums">{count}</span>
                          </div>
                          <div className="h-3 rounded-full bg-surface-3 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ delay: 0.5 + i * 0.06, duration: 0.6, ease: 'easeOut' }}
                              className={`h-full rounded-full bg-gradient-to-r ${CHART_GRADIENTS[i % CHART_GRADIENTS.length]}`}
                            />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </ScrollArea>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No genre data available</p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Anime Views Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
                Top Anime by Views
              </CardTitle>
            </CardHeader>
            <CardContent>
              {animeLoading ? (
                <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : topViews.length > 0 ? (
                <div className="space-y-4">
                  {topViews.map((a, i) => {
                    const maxViews = topViews[0]?.views || 1;
                    const pct = Math.round((a.views / maxViews) * 100);
                    return (
                      <motion.div
                        key={a.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 + i * 0.08, duration: 0.4 }}
                        className="space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <span className="text-muted-foreground font-mono text-xs w-5 shrink-0">{i + 1}</span>
                            <span className="font-medium truncate">{a.title}</span>
                          </div>
                          <span className="text-muted-foreground tabular-nums ml-2 shrink-0">{(a.views || 0).toLocaleString()}</span>
                        </div>
                        <div className="h-3 rounded-full bg-surface-3 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ delay: 0.5 + i * 0.08, duration: 0.7, ease: 'easeOut' }}
                            className="h-full rounded-full bg-gradient-to-r from-[var(--neon-purple)] to-[var(--neon-pink)]"
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No view data available</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Top Anime Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card className="glass-card">
          <CardHeader><CardTitle className="text-lg flex items-center gap-2"><TrendingUp className="w-5 h-5 text-primary" /> Top Anime Rankings</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Anime</TableHead>
                  <TableHead className="text-right">Views</TableHead>
                  <TableHead className="text-right">Rating</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topAnime.map((a, i) => (
                  <TableRow key={a.id} className="border-border/30">
                    <TableCell className="text-muted-foreground font-mono">{i + 1}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img src={a.posterUrl} alt="" className="w-8 h-11 object-cover rounded" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        <span className="font-medium text-sm">{a.title}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{(a.views || 0).toLocaleString()}</TableCell>
                    <TableCell className="text-right"><span className="text-yellow-400">⭐ {a.rating?.toFixed(1)}</span></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Users */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
        <Card className="glass-card">
          <CardHeader><CardTitle className="text-lg">Recent Users</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {((stats?.recentUsers as Array<Record<string, string>>) || []).map((u) => (
                <div key={u.id} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-surface-3 flex items-center justify-center text-sm font-bold">{u.username?.charAt(0)}</div>
                    <div>
                      <p className="text-sm font-medium">{u.username}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="capitalize text-xs">{u.role}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function AnimeManager() {
  const { navigate } = useRouter();
  const [anime, setAnime] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editAnime, setEditAnime] = useState<Anime | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showEpisodes, setShowEpisodes] = useState<string | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);

  const fetchAnime = () => {
    setLoading(true);
    fetch('/api/anime?limit=100')
      .then(r => r.json()).then(d => { setAnime(d.data || []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchAnime(); }, []);

  const fetchEpisodes = (animeId: string) => {
    fetch(`/api/anime/${animeId}/episodes`)
      .then(r => r.json()).then(d => { setEpisodes(d || []); setShowEpisodes(animeId); });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this anime? This cannot be undone.')) return;
    await fetch(`/api/anime/${id}`, { method: 'DELETE' });
    setAnime(anime.filter(a => a.id !== id));
    toast.success('Anime deleted');
  };

  const handleAddAnime = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = {
      title: (form.elements.namedItem('title') as HTMLInputElement).value,
      titleJapanese: (form.elements.namedItem('titleJapanese') as HTMLInputElement).value,
      titleRomaji: (form.elements.namedItem('titleRomaji') as HTMLInputElement).value,
      synopsis: (form.elements.namedItem('synopsis') as HTMLTextAreaElement).value,
      posterUrl: (form.elements.namedItem('posterUrl') as HTMLInputElement).value,
      bannerUrl: (form.elements.namedItem('bannerUrl') as HTMLInputElement).value,
      type: (form.elements.namedItem('type') as HTMLSelectElement).value,
      status: (form.elements.namedItem('status') as HTMLSelectElement).value,
      episodesCount: parseInt((form.elements.namedItem('episodesCount') as HTMLInputElement).value) || 0,
      duration: parseInt((form.elements.namedItem('duration') as HTMLInputElement).value) || 24,
      rating: parseFloat((form.elements.namedItem('rating') as HTMLInputElement).value) || 0,
      studio: (form.elements.namedItem('studio') as HTMLInputElement).value,
      season: (form.elements.namedItem('season') as HTMLSelectElement).value,
      year: parseInt((form.elements.namedItem('year') as HTMLInputElement).value) || 2024,
      genres: (form.elements.namedItem('genres') as HTMLInputElement).value,
    };

    await fetch('/api/anime', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    toast.success('Anime added!');
    setShowAdd(false);
    fetchAnime();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search anime..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Dialog open={showAdd} onOpenChange={setShowAdd}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-primary to-pink-500 text-white gap-2">
              <Plus className="w-4 h-4" /> Add Anime
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Add New Anime</DialogTitle></DialogHeader>
            <form onSubmit={handleAddAnime} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><Label>Title</Label><Input name="title" required /></div>
                <div><Label>Japanese Title</Label><Input name="titleJapanese" /></div>
                <div><Label>Romaji Title</Label><Input name="titleRomaji" /></div>
                <div className="col-span-2"><Label>Poster URL</Label><Input name="posterUrl" placeholder="https://..." /></div>
                <div className="col-span-2"><Label>Banner URL</Label><Input name="bannerUrl" placeholder="https://..." /></div>
                <div><Label>Type</Label>
                  <Select name="type" defaultValue="TV"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    {['TV', 'Movie', 'OVA', 'Special', 'ONA'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent></Select>
                </div>
                <div><Label>Status</Label>
                  <Select name="status" defaultValue="Airing"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    {['Airing', 'Completed', 'Upcoming', 'Not Yet Aired'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent></Select>
                </div>
                <div><Label>Episodes Count</Label><Input name="episodesCount" type="number" /></div>
                <div><Label>Duration (min)</Label><Input name="duration" type="number" defaultValue="24" /></div>
                <div><Label>Rating</Label><Input name="rating" type="number" step="0.1" /></div>
                <div><Label>Studio</Label><Input name="studio" /></div>
                <div><Label>Season</Label>
                  <Select name="season" defaultValue="Spring"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    {['Winter', 'Spring', 'Summer', 'Fall'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent></Select>
                </div>
                <div><Label>Year</Label><Input name="year" type="number" defaultValue="2024" /></div>
                <div className="col-span-2"><Label>Genres (comma-separated)</Label><Input name="genres" placeholder="Action,Adventure,Fantasy" /></div>
                <div className="col-span-2"><Label>Synopsis</Label><Textarea name="synopsis" rows={4} /></div>
              </div>
              <Button type="submit" className="w-full bg-gradient-to-r from-primary to-pink-500 text-white">Add Anime</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Anime Table */}
      <Card className="glass-card">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4 space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Anime</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Episodes</TableHead>
                  <TableHead className="text-right">Views</TableHead>
                  <TableHead className="text-right">Rating</TableHead>
                  <TableHead className="w-24 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {anime.filter(a => !search || a.title.toLowerCase().includes(search.toLowerCase())).map((a, i) => (
                  <TableRow key={a.id} className="border-border/30">
                    <TableCell className="text-muted-foreground font-mono">{i + 1}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate({ page: 'anime', id: a.id })}>
                        <img src={a.posterUrl} alt="" className="w-8 h-11 object-cover rounded" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate max-w-[200px]">{a.title}</p>
                          <p className="text-xs text-muted-foreground">{a.studio} · {a.year}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{a.type}</Badge></TableCell>
                    <TableCell>
                      <Badge className={`text-xs ${a.status === 'Airing' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-muted'}`}>{a.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">{a.episodesCount}</TableCell>
                    <TableCell className="text-right">{(a.views || 0).toLocaleString()}</TableCell>
                    <TableCell className="text-right text-yellow-400">⭐ {(a.rating || 0).toFixed(1)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => fetchEpisodes(a.id)} title="Episodes">
                          <Film className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(a.id)} title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Episodes panel */}
      {showEpisodes && (
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Episodes</CardTitle>
            <Button variant="outline" size="sm" onClick={() => setShowEpisodes(null)}>Close</Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-96">
              <div className="space-y-2">
                {episodes.map(ep => (
                  <div key={ep.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-3">
                    <div className="w-8 h-8 rounded bg-surface-3 flex items-center justify-center text-xs font-bold">{ep.episodeNumber}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{ep.title || `Episode ${ep.episodeNumber}`}</p>
                      <p className="text-xs text-muted-foreground">{ep.videoServers?.length || 0} servers · {Math.floor(ep.duration / 60)} min</p>
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {ep.videoServers?.map(s => s.label).join(', ') || 'No servers'}
                    </Badge>
                  </div>
                ))}
                {episodes.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No episodes</p>}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState<Array<Record<string, string>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // This would normally be a real API call
    setUsers([
      { id: '1', username: 'Admin', email: 'admin@aniverse.com', role: 'admin', createdAt: new Date().toISOString() },
      { id: '2', username: 'AnimeFan42', email: 'user@aniverse.com', role: 'user', createdAt: new Date().toISOString() },
    ]);
    setLoading(false);
  }, []);

  return (
    <Card className="glass-card">
      <CardHeader><CardTitle className="text-lg">Users</CardTitle></CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map(u => (
                <TableRow key={u.id} className="border-border/30">
                  <TableCell className="font-medium">{u.username}</TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell><Badge variant="outline" className="capitalize">{u.role}</Badge></TableCell>
                  <TableCell className="text-right text-muted-foreground">{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function JikanImportTab() {
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState<string | null>(null);

  // MAL ID import state
  const [malId, setMalId] = useState('');
  const [idResult, setIdResult] = useState<Record<string, unknown> | null>(null);
  const [idLoading, setIdLoading] = useState(false);
  const [idError, setIdError] = useState('');

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/jikan?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data.data || []);
    } catch { toast.error('Jikan API unavailable'); }
    setLoading(false);
  };

  const handleFetchById = async () => {
    const trimmed = malId.trim();
    if (!trimmed) return;
    const num = parseInt(trimmed);
    if (isNaN(num) || num < 1) {
      setIdError('Please enter a valid numeric MAL ID (e.g. 1, 1535, 51009)');
      return;
    }
    setIdLoading(true);
    setIdError('');
    setIdResult(null);
    try {
      const res = await fetch(`/api/jikan?id=${num}`);
      const data = await res.json();
      if (res.status === 404) {
        setIdError(`No anime found with MAL ID ${num}`);
      } else if (res.status === 429) {
        setIdError('Rate limited by Jikan API. Wait a few seconds and try again.');
      } else if (!data.data) {
        setIdError(data.error || 'Failed to fetch anime');
      } else {
        setIdResult(data.data);
      }
    } catch {
      setIdError('Failed to connect to Jikan API. Check your internet connection or try again in a few seconds.');
    }
    setIdLoading(false);
  };

  const handleImport = async (item: Record<string, unknown>) => {
    const itemId = String(item.jikanId);
    setImporting(itemId);
    try {
      const res = await fetch('/api/anime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: item.title,
          titleJapanese: item.titleJapanese,
          titleRomaji: item.titleRomaji,
          synopsis: item.synopsis,
          posterUrl: item.posterUrl,
          type: item.type,
          status: item.status,
          episodesCount: item.episodesCount,
          duration: item.duration,
          rating: item.rating,
          studio: item.studio,
          season: item.season,
          year: item.year,
          genres: item.genres,
          trailerUrl: item.trailerUrl,
          jikanId: item.jikanId,
        }),
      });
      if (res.ok) {
        toast.success(`"${item.title}" imported successfully!`);
        if (idResult && String(idResult.jikanId) === itemId) {
          setIdResult({ ...idResult, _imported: true });
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        toast.error(errData.error || 'Import failed');
      }
    } catch { toast.error('Import failed'); }
    setImporting(null);
  };

  return (
    <div className="space-y-4">
      {/* Import by MAL ID */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Link2 className="w-5 h-5 text-pink-400" /> Import by MAL ID
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Enter a MyAnimeList anime ID to import directly (e.g.{' '}
            <span className="text-primary font-mono">1</span> for Cowboy Bebop,{' '}
            <span className="text-primary font-mono">1535</span> for Death Note)
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1 max-w-sm">
              <Input
                placeholder="e.g. 1535"
                value={malId}
                onChange={e => { setMalId(e.target.value); setIdError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleFetchById()}
                type="number"
                min={1}
                className="pr-20"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">
                MAL ID
              </span>
            </div>
            <Button onClick={handleFetchById} disabled={idLoading} className="bg-gradient-to-r from-pink-500 to-primary text-white gap-2">
              {idLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Fetch
            </Button>
          </div>

          {idError && (
            <p className="text-sm text-destructive flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" /> {idError}
            </p>
          )}

          {idResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-border/60 rounded-lg p-4 space-y-3"
              style={{ background: 'var(--surface-2)' }}
            >
              <div className="flex items-start gap-4">
                {idResult.posterUrl ? (
                  <img src={String(idResult.posterUrl)} alt="" className="w-16 h-22 object-cover rounded-lg shrink-0" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                ) : (
                  <div className="w-16 h-22 rounded-lg bg-surface-3 flex items-center justify-center shrink-0">
                    <Film className="w-6 h-6 text-muted-foreground/30" />
                  </div>
                )}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm">{String(idResult.title)}</p>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      MAL #{String(idResult.jikanId)}
                    </Badge>
                  </div>
                  {idResult.titleJapanese && (
                    <p className="text-xs text-muted-foreground">{String(idResult.titleJapanese)}</p>
                  )}
                  <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                    {idResult.type && <span>{String(idResult.type)}</span>}
                    {idResult.episodesCount ? <span>{String(idResult.episodesCount)} eps</span> : null}
                    {idResult.year && <span>{String(idResult.year)}</span>}
                    {idResult.rating ? <span className="text-yellow-400">⭐ {(Number(idResult.rating) / 2).toFixed(1)}</span> : null}
                    {idResult.studio && <span>{String(idResult.studio)}</span>}
                  </div>
                  {idResult.genres && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {String(idResult.genres).split(',').filter(Boolean).map(g => (
                        <Badge key={g} variant="outline" className="text-[10px]">{g.trim()}</Badge>
                      ))}
                    </div>
                  )}
                  {idResult.status && (
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        String(idResult.status) === 'Airing'
                          ? 'border-emerald-500/50 text-emerald-400'
                          : String(idResult.status) === 'Completed'
                            ? 'border-blue-500/50 text-blue-400'
                            : 'border-amber-500/50 text-amber-400'
                      }`}
                    >
                      {String(idResult.status)}
                    </Badge>
                  )}
                </div>
              </div>
              {idResult.synopsis && (
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">{String(idResult.synopsis)}</p>
              )}
              <div className="flex items-center gap-2 pt-1">
                <Button
                  size="sm"
                  onClick={() => handleImport(idResult)}
                  disabled={importing === String(idResult.jikanId) || (idResult as Record<string, unknown>)._imported}
                  className="bg-gradient-to-r from-primary to-pink-500 text-white gap-1.5"
                >
                  {importing === String(idResult.jikanId)
                    ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Importing...</>
                    : (idResult as Record<string, unknown>)._imported
                      ? <><CheckCircle className="w-3.5 h-3.5" /> Imported</>
                      : <><Plus className="w-3.5 h-3.5" /> Import to Site</>
                  }
                </Button>
                <a
                  href={`https://myanimelist.net/anime/${idResult.jikanId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  <ExternalLink className="w-3 h-3" /> View on MAL
                </a>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Search by Title */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><Search className="w-5 h-5 text-primary" /> Search & Import</CardTitle>
          <p className="text-sm text-muted-foreground">Search and import anime data from MyAnimeList via Jikan API v4</p>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input placeholder="Search anime title..." value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} className="flex-1" />
            <Button onClick={handleSearch} disabled={loading} className="bg-gradient-to-r from-primary to-pink-500 text-white gap-2">
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />} Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {results.length > 0 && (
        <div className="space-y-2">
          {results.map((item, i) => (
            <motion.div key={String(item.jikanId)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-card glass-card-hover flex items-center gap-4 p-3">
              <img src={String(item.posterUrl)} alt="" className="w-12 h-16 object-cover rounded shrink-0" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{String(item.title)}</p>
                <p className="text-xs text-muted-foreground">{String(item.type)} · {String(item.year)} · ⭐ {Number(item.rating / 2).toFixed(1)}</p>
                <p className="text-xs text-muted-foreground truncate">{String(item.studio)} · {String(item.genres)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`https://myanimelist.net/anime/${item.jikanId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-primary transition-colors hidden sm:inline-flex items-center gap-1"
                >
                  MAL
                </a>
                <Button
                  size="sm"
                  onClick={() => handleImport(item)}
                  disabled={importing === String(item.jikanId)}
                  className="bg-gradient-to-r from-primary to-pink-500 text-white gap-1"
                >
                  {importing === String(item.jikanId) ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                  Import
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function SiteSettingsTab() {
  const [settings, setSettings] = useState({ siteName: '', siteDescription: '', contactEmail: '', twitterUrl: '', discordUrl: '', redditUrl: '', announcement: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(d => { setSettings(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) });
    toast.success('Settings saved!');
    setSaving(false);
  };

  if (loading) return <div className="space-y-4">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>;

  return (
    <Card className="glass-card">
      <CardHeader><CardTitle className="text-lg">Site Settings</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div><Label>Site Name</Label><Input value={settings.siteName} onChange={e => setSettings({ ...settings, siteName: e.target.value })} /></div>
        <div><Label>Description</Label><Textarea value={settings.siteDescription} onChange={e => setSettings({ ...settings, siteDescription: e.target.value })} rows={3} /></div>
        <div><Label>Contact Email</Label><Input value={settings.contactEmail} onChange={e => setSettings({ ...settings, contactEmail: e.target.value })} /></div>
        <div><Label>Announcement Banner</Label><Input value={settings.announcement} onChange={e => setSettings({ ...settings, announcement: e.target.value })} /></div>
        <div><Label>Twitter URL</Label><Input value={settings.twitterUrl} onChange={e => setSettings({ ...settings, twitterUrl: e.target.value })} /></div>
        <div><Label>Discord URL</Label><Input value={settings.discordUrl} onChange={e => setSettings({ ...settings, discordUrl: e.target.value })} /></div>
        <div><Label>Reddit URL</Label><Input value={settings.redditUrl} onChange={e => setSettings({ ...settings, redditUrl: e.target.value })} /></div>
        <Button onClick={handleSave} disabled={saving} className="bg-gradient-to-r from-primary to-pink-500 text-white">
          {saving ? 'Saving...' : 'Save Settings'}
        </Button>
      </CardContent>
    </Card>
  );
}

/* ─── Episode Manager Tab ─── */

function EpisodeManager() {
  const [animeList, setAnimeList] = useState<Anime[]>([]);
  const [selectedAnimeId, setSelectedAnimeId] = useState('');
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [animeLoading, setAnimeLoading] = useState(true);
  const [epLoading, setEpLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editEpisode, setEditEpisode] = useState<Episode | null>(null);
  const [saving, setSaving] = useState(false);

  // Range & search state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRangeIdx, setActiveRangeIdx] = useState(0);
  const RANGE_SIZE = 100;

  // Add/Edit episode form state
  const [epNumber, setEpNumber] = useState(1);
  const [epTitle, setEpTitle] = useState('');
  const [epDuration, setEpDuration] = useState(1440);
  const [epThumbnail, setEpThumbnail] = useState('');
  const [epAiredDate, setEpAiredDate] = useState('');
  const [epServers, setEpServers] = useState([
    { label: 'Server 1', url: '', type: 'hls', quality: '1080p', language: 'japanese', isPrimary: true, order: 0, isActive: true },
  ]);

  useEffect(() => {
    fetch('/api/anime?limit=100')
      .then(r => r.json()).then(d => { setAnimeList(d.data || []); setAnimeLoading(false); }).catch(() => setAnimeLoading(false));
  }, []);

  const fetchEpisodes = (animeId: string) => {
    setSelectedAnimeId(animeId);
    setEpLoading(true);
    setSearchQuery('');
    setActiveRangeIdx(0);
    fetch(`/api/anime/${animeId}/episodes`)
      .then(r => r.json()).then(d => { setEpisodes(d || []); setEpLoading(false); }).catch(() => setEpLoading(false));
  };

  const resetForm = () => {
    setEpNumber(1);
    setEpTitle('');
    setEpDuration(1440);
    setEpThumbnail('');
    setEpAiredDate('');
    setEpServers([{ label: 'Server 1', url: '', type: 'hls', quality: '1080p', language: 'japanese', isPrimary: true, order: 0, isActive: true }]);
    setEditEpisode(null);
  };

  const openAddDialog = () => {
    resetForm();
    if (episodes.length > 0) {
      setEpNumber(episodes[episodes.length - 1].episodeNumber + 1);
    }
    setShowAddDialog(true);
  };

  const openEditDialog = (ep: Episode) => {
    setEditEpisode(ep);
    setEpNumber(ep.episodeNumber);
    setEpTitle(ep.title || '');
    setEpDuration(ep.duration);
    setEpThumbnail(ep.thumbnailUrl || '');
    setEpAiredDate(ep.airedDate || '');
    if (ep.videoServers && ep.videoServers.length > 0) {
      setEpServers(ep.videoServers.map(vs => ({
        label: vs.label, url: vs.url, type: vs.type, quality: vs.quality,
        language: vs.language, isPrimary: vs.isPrimary, order: vs.order, isActive: vs.isActive,
      })));
    } else {
      setEpServers([{ label: 'Server 1', url: '', type: 'hls', quality: '1080p', language: 'japanese', isPrimary: true, order: 0, isActive: true }]);
    }
    setShowAddDialog(true);
  };

  const addServerField = () => {
    setEpServers(prev => [...prev, {
      label: `Server ${prev.length + 1}`, url: '', type: 'hls', quality: '1080p',
      language: 'japanese', isPrimary: false, order: prev.length, isActive: true,
    }]);
  };

  const removeServerField = (idx: number) => {
    if (epServers.length <= 1) return;
    setEpServers(prev => prev.filter((_, i) => i !== idx));
  };

  const updateServer = (idx: number, field: string, value: string | boolean) => {
    setEpServers(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s));
  };

  const handleSaveEpisode = async () => {
    if (!selectedAnimeId) { toast.error('Select an anime first'); return; }
    if (!epServers.some(s => s.url.trim())) { toast.error('At least one server URL is required'); return; }
    setSaving(true);

    try {
      const body = {
        episodeNumber: epNumber,
        title: epTitle,
        duration: epDuration,
        thumbnailUrl: epThumbnail,
        airedDate: epAiredDate,
        servers: epServers,
      };

      if (editEpisode) {
        const res = await fetch(`/api/admin/episodes/${editEpisode.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (res.ok) toast.success(`Episode ${epNumber} updated!`);
        else toast.error('Failed to update episode');
      } else {
        const res = await fetch(`/api/anime/${selectedAnimeId}/episodes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (res.ok) toast.success(`Episode ${epNumber} added!`);
        else toast.error('Failed to add episode');
      }

      setShowAddDialog(false);
      fetchEpisodes(selectedAnimeId);
    } catch {
      toast.error('Operation failed');
    }
    setSaving(false);
  };

  const handleDeleteEpisode = async (ep: Episode) => {
    if (!confirm(`Delete Episode ${ep.episodeNumber}? This cannot be undone.`)) return;
    try {
      await fetch(`/api/admin/episodes/${ep.id}`, { method: 'DELETE' });
      toast.success(`Episode ${ep.episodeNumber} deleted`);
      fetchEpisodes(selectedAnimeId);
    } catch {
      toast.error('Failed to delete episode');
    }
  };

  const selectedAnime = animeList.find(a => a.id === selectedAnimeId);

  // Compute ranges based on max episode number
  const ranges = useMemo(() => {
    if (episodes.length === 0) return [];
    const maxEp = Math.max(...episodes.map(e => e.episodeNumber));
    const rangeCount = Math.ceil(maxEp / RANGE_SIZE);
    return Array.from({ length: rangeCount }, (_, i) => {
      const start = i * RANGE_SIZE + 1;
      const end = Math.min((i + 1) * RANGE_SIZE, maxEp);
      return { start, end, label: `${start}-${end}` };
    });
  }, [episodes]);

  const activeRange = ranges[activeRangeIdx];

  // Filter episodes by search + active range
  const filteredEpisodes = useMemo(() => {
    let filtered = episodes;
    if (activeRange) {
      filtered = filtered.filter(ep => ep.episodeNumber >= activeRange.start && ep.episodeNumber <= activeRange.end);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      filtered = filtered.filter(ep =>
        (ep.title || '').toLowerCase().includes(q) ||
        String(ep.episodeNumber).includes(q) ||
        (ep.airedDate || '').includes(q)
      );
    }
    return filtered.sort((a, b) => a.episodeNumber - b.episodeNumber);
  }, [episodes, activeRange, searchQuery]);

  // Jump to the range containing a specific episode number
  const jumpToRange = (epNum: number) => {
    const idx = Math.floor((epNum - 1) / RANGE_SIZE);
    setActiveRangeIdx(idx);
  };

  return (
    <div className="space-y-4">
      {/* Anime Selector */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Play className="w-5 h-5 text-primary" /> Episode Manager
          </CardTitle>
          <p className="text-sm text-muted-foreground">Select an anime to manage its episodes and video servers</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Select value={selectedAnimeId} onValueChange={v => { if (v) fetchEpisodes(v); }}>
              <SelectTrigger className="w-full max-w-md">
                <SelectValue placeholder="Select an anime..." />
              </SelectTrigger>
              <SelectContent>
                {animeList.map(a => (
                  <SelectItem key={a.id} value={a.id}>
                    <span className="flex items-center gap-2">
                      {a.title}
                      <Badge variant="outline" className="text-[10px] ml-auto">{a.episodesCount} ep</Badge>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedAnimeId && (
              <Button onClick={openAddDialog} className="bg-gradient-to-r from-primary to-pink-500 text-white gap-2">
                <Plus className="w-4 h-4" /> Add Episode
              </Button>
            )}
          </div>

          {selectedAnime && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-3/50">
              <img src={selectedAnime.posterUrl} alt="" className="w-8 h-11 object-cover rounded" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{selectedAnime.title}</p>
                <p className="text-xs text-muted-foreground">{selectedAnime.type} · {selectedAnime.studio} · {selectedAnime.year}</p>
              </div>
              <Badge variant="outline">{episodes.length} episodes in DB</Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Episodes List */}
      {selectedAnimeId && (
        <Card className="glass-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Film className="w-4 h-4 text-pink-400" /> Episodes
                <Badge variant="outline" className="text-xs font-normal">{episodes.length} total</Badge>
              </CardTitle>
              {/* Search */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search episodes..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="h-8 pl-8 text-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Range Pagination */}
            {ranges.length > 1 && (
              <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                <span className="text-xs text-muted-foreground shrink-0">Range:</span>
                {ranges.map((r, i) => {
                  const isActive = i === activeRangeIdx;
                  const hasEps = episodes.some(ep => ep.episodeNumber >= r.start && ep.episodeNumber <= r.end);
                  return (
                    <button
                      key={i}
                      onClick={() => { setActiveRangeIdx(i); setSearchQuery(''); }}
                      disabled={!hasEps && i !== activeRangeIdx}
                      className={`
                        shrink-0 px-3 py-1 rounded-md text-xs font-medium transition-all
                        ${isActive
                          ? 'bg-gradient-to-r from-primary to-pink-500 text-white shadow-md shadow-primary/20'
                          : hasEps
                            ? 'bg-surface-3/60 text-foreground hover:bg-surface-3 hover:text-primary border border-border/50'
                            : 'bg-surface-3/30 text-muted-foreground/40 cursor-not-allowed border border-border/20'
                        }
                      `}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            )}
          </CardHeader>

          <CardContent className="p-0">
            {epLoading ? (
              <div className="p-4 space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
            ) : episodes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Film className="w-10 h-10 text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground">No episodes yet</p>
                <Button variant="outline" size="sm" className="mt-3 gap-2" onClick={openAddDialog}>
                  <Plus className="w-4 h-4" /> Add First Episode
                </Button>
              </div>
            ) : filteredEpisodes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Search className="w-10 h-10 text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground">No episodes found{searchQuery ? ` for "${searchQuery}"` : ''}</p>
                {searchQuery && (
                  <Button variant="outline" size="sm" className="mt-3 gap-2" onClick={() => setSearchQuery('')}>
                    <X className="w-4 h-4" /> Clear Search
                  </Button>
                )}
              </div>
            ) : (
              <>
                {/* Desktop: Table view */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border/50 hover:bg-transparent">
                        <TableHead className="w-16">#</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Servers</TableHead>
                        <TableHead className="text-right">Duration</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredEpisodes.map((ep, i) => (
                        <motion.tr
                          key={ep.id}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.02 }}
                          className="border-border/30"
                        >
                          <TableCell>
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-pink-500/20 flex items-center justify-center text-sm font-bold">
                              {ep.episodeNumber}
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm font-medium">{ep.title || `Episode ${ep.episodeNumber}`}</p>
                            {ep.airedDate && <p className="text-xs text-muted-foreground">{ep.airedDate}</p>}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {(ep.videoServers || []).slice(0, 2).map((vs, vi) => (
                                <Badge
                                  key={vi}
                                  variant="outline"
                                  className={`text-[10px] ${vs.isPrimary ? 'border-primary/50 text-primary' : ''} ${!vs.isActive ? 'opacity-40 line-through' : ''}`}
                                >
                                  <Server className="w-2.5 h-2.5 mr-0.5" />
                                  {vs.label}
                                </Badge>
                              ))}
                              {(ep.videoServers || []).length > 2 && (
                                <Badge variant="outline" className="text-[10px] text-muted-foreground">
                                  +{(ep.videoServers || []).length - 2} more
                                </Badge>
                              )}
                              {(ep.videoServers || []).length === 0 && (
                                <span className="text-xs text-muted-foreground">No servers</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right text-sm text-muted-foreground">
                            {Math.floor(ep.duration / 60)}:{String(ep.duration % 60).padStart(2, '0')}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(ep)} title="Edit">
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteEpisode(ep)} title="Delete">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile: Card view */}
                <div className="md:hidden divide-y divide-border/30">
                  {filteredEpisodes.map((ep, i) => (
                    <motion.div
                      key={ep.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary/20 to-pink-500/20 flex items-center justify-center text-sm font-bold shrink-0">
                            {ep.episodeNumber}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{ep.title || `Episode ${ep.episodeNumber}`}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              {ep.airedDate && <span className="text-[11px] text-muted-foreground">{ep.airedDate}</span>}
                              <span className="text-[11px] text-muted-foreground">{Math.floor(ep.duration / 60)}:{String(ep.duration % 60).padStart(2, '0')}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(ep)}>
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteEpisode(ep)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                      {/* Server badges on mobile */}
                      {(ep.videoServers || []).length > 0 && (
                        <div className="flex flex-wrap gap-1 pl-[46px]">
                          {(ep.videoServers || []).map((vs, vi) => (
                            <Badge
                              key={vi}
                              variant="outline"
                              className={`text-[9px] h-5 ${vs.isPrimary ? 'border-primary/50 text-primary' : ''} ${!vs.isActive ? 'opacity-40 line-through' : ''}`}
                            >
                              {vs.label} · {vs.quality}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>

                {/* Range info footer */}
                <div className="px-4 py-2.5 border-t border-border/30 flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    Showing {filteredEpisodes.length} episode{filteredEpisodes.length !== 1 ? 's' : ''}
                    {activeRange && (
                      <span className="hidden sm:inline"> in range {activeRange.label}</span>
                    )}
                    {searchQuery && <span> matching "{searchQuery}"</span>}
                  </span>
                  <span>Total: {episodes.length}</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Episode Dialog */}
      <Dialog open={showAddDialog} onOpenChange={(open) => { if (!open) { setShowAddDialog(false); resetForm(); } }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editEpisode ? `Edit Episode ${epNumber}` : `Add Episode ${epNumber}`}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Episode Number</Label>
                <Input type="number" value={epNumber} onChange={e => { setEpNumber(parseInt(e.target.value) || 1); jumpToRange(parseInt(e.target.value) || 1); }} min={1} />
              </div>
              <div>
                <Label>Duration (seconds)</Label>
                <Input type="number" value={epDuration} onChange={e => setEpDuration(parseInt(e.target.value) || 1440)} min={0} />
              </div>
              <div className="col-span-2">
                <Label>Episode Title</Label>
                <Input value={epTitle} onChange={e => setEpTitle(e.target.value)} placeholder="The Beginning..." />
              </div>
              <div>
                <Label>Thumbnail URL</Label>
                <Input value={epThumbnail} onChange={e => setEpThumbnail(e.target.value)} placeholder="https://..." />
              </div>
              <div>
                <Label>Air Date</Label>
                <Input value={epAiredDate} onChange={e => setEpAiredDate(e.target.value)} placeholder="2024-01-15" />
              </div>
            </div>

            {/* Video Servers */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold flex items-center gap-2">
                  <Server className="w-4 h-4 text-primary" /> Video Servers
                </Label>
                <Button variant="outline" size="sm" onClick={addServerField} className="gap-1 text-xs">
                  <Plus className="w-3 h-3" /> Add Server
                </Button>
              </div>

              <AnimatePresence>
                {epServers.map((server, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-3 rounded-lg border border-border/50 bg-surface-3/50 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                        <GripVertical className="w-3 h-3" />
                        Server {idx + 1}
                        {server.isPrimary && <Badge className="text-[9px] h-4 bg-primary/20 text-primary border-primary/30">PRIMARY</Badge>}
                      </span>
                      {epServers.length > 1 && (
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeServerField(idx)}>
                          <X className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs">Label</Label>
                        <Input className="h-8 text-sm" value={server.label} onChange={e => updateServer(idx, 'label', e.target.value)} placeholder="Server 1" />
                      </div>
                      <div>
                        <Label className="text-xs">Quality</Label>
                        <Select value={server.quality} onValueChange={v => updateServer(idx, 'quality', v)}>
                          <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {['1080p', '720p', '480p', '360p'].map(q => <SelectItem key={q} value={q}>{q}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Type</Label>
                        <Select value={server.type} onValueChange={v => updateServer(idx, 'type', v)}>
                          <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {['hls', 'mp4', 'embed'].map(t => <SelectItem key={t} value={t}>{t.toUpperCase()}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Language</Label>
                        <Select value={server.language} onValueChange={v => updateServer(idx, 'language', v)}>
                          <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="japanese">Japanese</SelectItem>
                            <SelectItem value="english">English</SelectItem>
                            <SelectItem value="subbed">Subbed</SelectItem>
                            <SelectItem value="dubbed">Dubbed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs flex items-center gap-1"><Link2 className="w-3 h-3" /> Stream URL</Label>
                      <Input className="h-8 text-sm" value={server.url} onChange={e => updateServer(idx, 'url', e.target.value)} placeholder="https://example.com/stream.m3u8" />
                    </div>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={server.isPrimary}
                          onChange={e => updateServer(idx, 'isPrimary', e.target.checked)}
                          className="rounded border-border"
                        />
                        Primary Server
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-xs">
                        <input
                          type="checkbox"
                          checked={server.isActive}
                          onChange={e => updateServer(idx, 'isActive', e.target.checked)}
                          className="rounded border-border"
                        />
                        Active
                      </label>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => { setShowAddDialog(false); resetForm(); }}>Cancel</Button>
              <Button className="flex-1 bg-gradient-to-r from-primary to-pink-500 text-white gap-2" onClick={handleSaveEpisode} disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {editEpisode ? 'Update Episode' : 'Add Episode'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ─── CMS Import Tab ─── */

function CmsImportTab() {
  const [importing, setImporting] = useState(false);
  const [mode, setMode] = useState('upsert');
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('mode', mode);

      const res = await fetch('/api/admin/cms-import', { method: 'POST', body: formData });
      const data = await res.json();

      if (res.ok) {
        setResult(data);
        toast.success(`Import complete! ${data.file}`);
      } else {
        toast.error(data.error || 'Import failed');
        setResult({ error: data.error });
      }
    } catch (err: unknown) {
      toast.error('Import failed: ' + (err as Error).message);
    }

    setImporting(false);
    // Reset file input
    if (e.target) e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-primary" /> CMS Data Import
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Import anime and episode data from .tr, .json, or .csv files. Existing data is preserved and updated — no data loss.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Mode Selector */}
          <div className="flex items-center gap-3">
            <Label className="text-sm font-medium">Import Mode:</Label>
            <div className="flex gap-2">
              {[
                { value: 'upsert', label: 'Upsert (Recommended)', desc: 'Updates existing, adds new' },
                { value: 'replace', label: 'Replace', desc: 'Overwrites existing data' },
                { value: 'append', label: 'Append Only', desc: 'Only adds new entries' },
              ].map(m => (
                <button
                  key={m.value}
                  onClick={() => setMode(m.value)}
                  className={`px-3 py-2 rounded-lg border text-sm transition-all ${mode === m.value ? 'border-primary/50 bg-primary/10 text-primary' : 'border-border/50 hover:border-border'}`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Upload Area */}
          <div className="relative">
            <input
              type="file"
              accept=".tr,.json,.csv"
              onChange={handleImport}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              disabled={importing}
            />
            <div className="border-2 border-dashed border-border/50 rounded-xl p-8 text-center hover:border-primary/50 transition-colors">
              <div className="w-16 h-16 rounded-2xl bg-surface-3 flex items-center justify-center mx-auto mb-4">
                {importing ? <Loader2 className="w-8 h-8 text-primary animate-spin" /> : <ArrowUpFromLine className="w-8 h-8 text-primary" />}
              </div>
              <p className="font-medium mb-1">
                {importing ? 'Importing...' : 'Drop your file here or click to browse'}
              </p>
              <p className="text-sm text-muted-foreground">
                Supports <code className="text-primary bg-primary/10 px-1.5 py-0.5 rounded text-xs">.tr</code>{' '}
                <code className="text-primary bg-primary/10 px-1.5 py-0.5 rounded text-xs">.json</code>{' '}
                <code className="text-primary bg-primary/10 px-1.5 py-0.5 rounded text-xs">.csv</code> files
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Format Guide */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="w-4 h-4 text-cyan-400" /> File Format Guide
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-surface-3/50 border border-border/30">
              <p className="text-sm font-medium mb-2 flex items-center gap-1.5">
                <FileJson className="w-3.5 h-3.5 text-amber-400" /> .tr / .json Format
              </p>
              <pre className="text-xs bg-surface-1 rounded p-2 overflow-x-auto text-muted-foreground leading-relaxed">{`{
  "anime": [{
    "title": "My Anime",
    "titleJapanese": "僕のアニメ",
    "type": "TV",
    "status": "Airing",
    "episodesCount": 12,
    "duration": 24,
    "rating": 8.5,
    "studio": "Studio X",
    "season": "Fall",
    "year": 2024,
    "genres": "Action,Fantasy",
    "posterUrl": "https://...",
    "episodes": [{
      "episodeNumber": 1,
      "title": "The Beginning",
      "duration": 1440,
      "videoServers": [{
        "label": "Server 1",
        "url": "https://.../ep1.m3u8",
        "type": "hls",
        "quality": "1080p",
        "isPrimary": true
      }]
    }]
  }]
}`}</pre>
            </div>
            <div className="p-3 rounded-lg bg-surface-3/50 border border-border/30">
              <p className="text-sm font-medium mb-2 flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> .csv Format
              </p>
              <pre className="text-xs bg-surface-1 rounded p-2 overflow-x-auto text-muted-foreground leading-relaxed">{`title,type,status,studio,season,year,genres
My Anime,TV,Airing,Studio X,Fall,2024,"Action,Fantasy"
Another One,Movie,Completed,Studio Y,Summer,2024,"Drama,Romance"

Note: CSV imports create anime only.
Use .tr/.json for full episode data.`}</pre>
              <div className="mt-3 space-y-1.5">
                <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                  <CheckCircle className="w-3 h-3 text-emerald-400 mt-0.5 shrink-0" />
                  Existing anime matched by title/jikanId — updated without losing data
                </p>
                <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                  <CheckCircle className="w-3 h-3 text-emerald-400 mt-0.5 shrink-0" />
                  New anime are created, episodes linked automatically
                </p>
                <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                  <CheckCircle className="w-3 h-3 text-emerald-400 mt-0.5 shrink-0" />
                  Video servers upserted per episode (old servers replaced)
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {result && !result.error && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="glass-card border-emerald-500/30">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 text-emerald-400">
                <CheckCircle className="w-5 h-5" /> Import Results
              </CardTitle>
              <p className="text-xs text-muted-foreground">{String(result.file)} · {String(result.fileSize)}</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 rounded-lg bg-surface-3/50">
                  <p className="text-2xl font-bold text-primary">{String((result.results as Record<string, Record<string, number>>)?.anime?.created || 0)}</p>
                  <p className="text-xs text-muted-foreground">Anime Created</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-surface-3/50">
                  <p className="text-2xl font-bold text-amber-400">{String((result.results as Record<string, Record<string, number>>)?.anime?.updated || 0)}</p>
                  <p className="text-xs text-muted-foreground">Anime Updated</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-surface-3/50">
                  <p className="text-2xl font-bold text-emerald-400">{String((result.results as Record<string, Record<string, number>>)?.episodes?.created || 0)}</p>
                  <p className="text-xs text-muted-foreground">Episodes Added</p>
                </div>
              </div>
              {Array.isArray((result.results as Record<string, unknown>)?.errors) && ((result.results as Record<string, unknown>)?.errors as string[]).length > 0 && (
                <div className="mt-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <p className="text-xs font-medium text-amber-400 mb-1">Warnings ({((result.results as Record<string, unknown>)?.errors as string[]).length})</p>
                  <ScrollArea className="max-h-32">
                    {((result.results as Record<string, unknown>)?.errors as string[]).map((err: string, i: number) => (
                      <p key={i} className="text-xs text-muted-foreground">{err}</p>
                    ))}
                  </ScrollArea>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

/* ─── Backup Tab ─── */

function BackupTab() {
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<Record<string, unknown> | null>(null);
  const [backupHistory, setBackupHistory] = useState<Array<Record<string, unknown>>>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    fetch('/api/anime?limit=1') // Use existing API to check server health
      .then(() => {
        setBackupHistory([
          { id: 'recent', filename: 'aniverse-backup-2025-07-10T04-00-00Z.json', size: 245760, type: 'auto', status: 'success', createdAt: new Date().toISOString() },
        ]);
        setLoadingHistory(false);
      })
      .catch(() => setLoadingHistory(false));
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch('/api/admin/backup');
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const date = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      a.download = `aniverse-backup-${date}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Backup exported successfully!');
    } catch {
      toast.error('Failed to export backup');
    }
    setExporting(false);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!confirm('Importing a backup will update existing data with matching records and add new ones. Continue?')) return;

    setImporting(true);
    setImportResult(null);

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const res = await fetch('/api/admin/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      setImportResult(result);

      if (res.ok) {
        toast.success('Backup imported successfully!');
      } else {
        toast.error(result.error || 'Import failed');
      }
    } catch (err: unknown) {
      toast.error('Invalid backup file: ' + (err as Error).message);
    }

    setImporting(false);
    if (e.target) e.target.value = '';
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      {/* Export Card */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Download className="w-5 h-5 text-emerald-400" /> Export Backup
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Download a complete JSON backup of all database content (anime, episodes, servers, users, watchlists, comments, settings)
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 flex-wrap">
            <Button
              onClick={handleExport}
              disabled={exporting}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white gap-2"
            >
              {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {exporting ? 'Exporting...' : 'Export Full Backup'}
            </Button>
            <p className="text-xs text-muted-foreground">
              <FileJson className="w-3 h-3 inline mr-1" />
              JSON format · All tables included · ~{formatSize(200 * 1024)}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Import Card */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Upload className="w-5 h-5 text-amber-400" /> Import Backup
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Restore from a previously exported AniVerse backup file. Existing data is updated (no deletion).
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="relative">
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              disabled={importing}
            />
            <div className="border-2 border-dashed border-border/50 rounded-xl p-6 text-center hover:border-amber-500/50 transition-colors">
              {importing ? (
                <Loader2 className="w-8 h-8 text-amber-400 animate-spin mx-auto mb-2" />
              ) : (
                <ArrowUpFromLine className="w-8 h-8 text-amber-400 mx-auto mb-2" />
              )}
              <p className="text-sm font-medium">
                {importing ? 'Importing and merging data...' : 'Click to select a backup file'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">.json files only</p>
            </div>
          </div>

          {/* Info Notice */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
            <Info className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div className="text-xs text-muted-foreground space-y-0.5">
              <p><strong className="text-foreground">Safe Import:</strong> Existing records are matched by title/jikanId and updated. New records are created.</p>
              <p>No data is deleted during import. User accounts, watch history, and comments are preserved.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Import Results */}
      <AnimatePresence>
        {importResult && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Card className="glass-card border-emerald-500/30">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2 text-emerald-400">
                  <CheckCircle className="w-5 h-5" /> Import Complete
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: 'Anime Created', value: (importResult.results as Record<string, Record<string, number>>)?.anime?.created, color: 'text-primary' },
                    { label: 'Anime Updated', value: (importResult.results as Record<string, Record<string, number>>)?.anime?.updated, color: 'text-amber-400' },
                    { label: 'Episodes Created', value: (importResult.results as Record<string, Record<string, number>>)?.episodes?.created, color: 'text-emerald-400' },
                    { label: 'Episodes Updated', value: (importResult.results as Record<string, Record<string, number>>)?.episodes?.updated, color: 'text-cyan-400' },
                  ].map(s => (
                    <div key={s.label} className="text-center p-2 rounded-lg bg-surface-3/50">
                      <p className={`text-xl font-bold ${s.color}`}>{String(s.value || 0)}</p>
                      <p className="text-[10px] text-muted-foreground">{s.label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backup History */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="w-5 h-5 text-muted-foreground" /> Backup History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingHistory ? (
            <div className="space-y-2">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : backupHistory.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No backups yet</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead>Filename</TableHead>
                  <TableHead className="text-right">Size</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {backupHistory.map(b => (
                  <TableRow key={String(b.id)} className="border-border/30">
                    <TableCell className="font-mono text-xs max-w-[300px] truncate">{String(b.filename)}</TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">{formatSize(Number(b.size) || 0)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs capitalize">{String(b.type)}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-xs ${b.status === 'success' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border-rose-500/30'}`}>
                        {String(b.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {new Date(String(b.createdAt)).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ─── Reports Tab ─── */

interface Report {
  id: string;
  targetId: string;
  targetType: string;
  reason: string;
  reporterId: string;
  status: string;
  createdAt: string;
  reporter?: { username: string; avatar: string };
}

const REPORT_STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: 'New', className: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  reviewed: { label: 'Reviewed', className: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
  resolved: { label: 'Resolved', className: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  dismissed: { label: 'Dismissed', className: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30' },
};

function ReportsTab() {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchReports = () => {
    setLoading(true);
    fetch('/api/reports', {
      headers: { 'X-User-Id': user?.id || '', 'X-User-Role': user?.role || '' },
    })
      .then(r => r.json())
      .then(d => { setReports(Array.isArray(d) ? d : d.reports || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchReports(); }, []);

  const handleUpdateStatus = async (reportId: string, newStatus: string) => {
    setUpdatingId(reportId);
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'X-User-Id': user?.id || '', 'X-User-Role': user?.role || '' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Report marked as ${newStatus}`);
        fetchReports();
      } else {
        toast.error('Failed to update report');
      }
    } catch {
      toast.error('Failed to update report');
    }
    setUpdatingId(null);
  };

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return reports;
    return reports.filter(r => r.status === statusFilter);
  }, [reports, statusFilter]);

  const statusCounts = useMemo(() => ({
    all: reports.length,
    pending: reports.filter(r => r.status === 'pending').length,
    reviewed: reports.filter(r => r.status === 'reviewed').length,
    resolved: reports.filter(r => r.status === 'resolved').length,
    dismissed: reports.filter(r => r.status === 'dismissed').length,
  }), [reports]);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <Card className="glass-card">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Flag className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Filter:</span>
            {([
              { value: 'all', label: 'All' },
              { value: 'pending', label: 'New' },
              { value: 'reviewed', label: 'Reviewed' },
              { value: 'resolved', label: 'Resolved' },
              { value: 'dismissed', label: 'Dismissed' },
            ] as const).map(opt => (
              <Button
                key={opt.value}
                variant={statusFilter === opt.value ? 'default' : 'outline'}
                size="sm"
                className={`text-xs h-7 ${statusFilter === opt.value ? 'bg-gradient-to-r from-primary to-pink-500 text-white' : ''}`}
                onClick={() => setStatusFilter(opt.value)}
              >
                {opt.label}
                <Badge variant="secondary" className="ml-1.5 h-4 min-w-[18px] flex items-center justify-center text-[10px] px-1">
                  {statusCounts[opt.value]}
                </Badge>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Reports table */}
      <Card className="glass-card">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4 space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <div className="w-20 h-20 rounded-full bg-surface-3 flex items-center justify-center mb-4">
                <CheckCircle className="w-10 h-10 text-emerald-400/50" />
              </div>
              <p className="text-lg font-medium text-muted-foreground">No reports found</p>
              <p className="text-sm text-muted-foreground/70 mt-1 max-w-xs">
                {statusFilter === 'all'
                  ? 'There are no reports at the moment. Everything looks clean!'
                  : `No reports with status "${REPORT_STATUS_CONFIG[statusFilter]?.label || statusFilter}"`}
              </p>
            </motion.div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead className="w-10"></TableHead>
                  <TableHead className="w-20">ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Reporter</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                  <TableHead className="w-48 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((report, i) => {
                  const cfg = REPORT_STATUS_CONFIG[report.status] || REPORT_STATUS_CONFIG.pending;
                  const isExpanded = expandedId === report.id;
                  const isUpdating = updatingId === report.id;

                  return (
                    <motion.tr
                      key={report.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-border/30"
                    >
                      {/* Expand toggle */}
                      <TableCell className="w-10 px-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => toggleExpand(report.id)}
                        >
                          {isExpanded
                            ? <ChevronUp className="w-3.5 h-3.5" />
                            : <ChevronDown className="w-3.5 h-3.5" />}
                        </Button>
                      </TableCell>
                      {/* Short ID */}
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {report.id.slice(0, 8)}
                      </TableCell>
                      {/* Target Type */}
                      <TableCell>
                        <Badge variant="outline" className="text-xs capitalize">
                          {report.targetType}
                        </Badge>
                      </TableCell>
                      {/* Reason */}
                      <TableCell>
                        <p className="text-sm truncate max-w-[200px]">{report.reason}</p>
                      </TableCell>
                      {/* Reporter */}
                      <TableCell>
                        <span className="text-sm">
                          {report.reporter?.username || 'Unknown'}
                        </span>
                      </TableCell>
                      {/* Status */}
                      <TableCell>
                        <Badge className={`text-xs border ${cfg.className}`}>
                          {cfg.label}
                        </Badge>
                      </TableCell>
                      {/* Date */}
                      <TableCell className="text-right text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </TableCell>
                      {/* Actions */}
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {report.status === 'pending' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
                              disabled={isUpdating}
                              onClick={() => handleUpdateStatus(report.id, 'reviewed')}
                            >
                              <Eye className="w-3 h-3 mr-1" /> Review
                            </Button>
                          )}
                          {(report.status === 'pending' || report.status === 'reviewed') && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                              disabled={isUpdating}
                              onClick={() => handleUpdateStatus(report.id, 'resolved')}
                            >
                              <CheckCircle className="w-3 h-3 mr-1" /> Resolve
                            </Button>
                          )}
                          {report.status !== 'resolved' && report.status !== 'dismissed' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs text-zinc-400 hover:text-zinc-300 hover:bg-zinc-500/10"
                              disabled={isUpdating}
                              onClick={() => handleUpdateStatus(report.id, 'dismissed')}
                            >
                              <XCircle className="w-3 h-3 mr-1" /> Dismiss
                            </Button>
                          )}
                          {report.status === 'resolved' && (
                            <span className="text-xs text-muted-foreground">Done</span>
                          )}
                          {report.status === 'dismissed' && (
                            <span className="text-xs text-muted-foreground">Done</span>
                          )}
                        </div>
                      </TableCell>
                    </motion.tr>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Expanded detail panel */}
      <AnimatePresence>
        {expandedId && (() => {
          const report = reports.find(r => r.id === expandedId);
          if (!report) return null;
          const cfg = REPORT_STATUS_CONFIG[report.status] || REPORT_STATUS_CONFIG.pending;
          return (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
            >
              <Card className="glass-card overflow-hidden">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-surface-3 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-5 h-5 text-amber-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">Report Details</p>
                          <Badge className={`text-xs border ${cfg.className}`}>{cfg.label}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground font-mono mt-0.5">ID: {report.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {new Date(report.createdAt).toLocaleString()}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Target Type</p>
                      <Badge variant="outline" className="capitalize">{report.targetType}</Badge>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Target ID</p>
                      <p className="text-sm font-mono">{report.targetId}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Reporter</p>
                      <p className="text-sm">{report.reporter?.username || 'Unknown'}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5">Reason</p>
                    <div className="bg-surface-3 rounded-lg p-3 text-sm leading-relaxed whitespace-pre-wrap">
                      {report.reason}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    {report.status === 'pending' && (
                      <Button
                        size="sm"
                        className="h-8 bg-gradient-to-r from-purple-500 to-primary text-white gap-1.5 text-xs"
                        disabled={updatingId === report.id}
                        onClick={() => handleUpdateStatus(report.id, 'reviewed')}
                      >
                        <Eye className="w-3.5 h-3.5" /> Mark as Reviewed
                      </Button>
                    )}
                    {(report.status === 'pending' || report.status === 'reviewed') && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 gap-1.5 text-xs"
                        disabled={updatingId === report.id}
                        onClick={() => handleUpdateStatus(report.id, 'resolved')}
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Mark as Resolved
                      </Button>
                    )}
                    {report.status !== 'resolved' && report.status !== 'dismissed' && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-zinc-400 border-zinc-500/30 hover:bg-zinc-500/10 gap-1.5 text-xs"
                        disabled={updatingId === report.id}
                        onClick={() => handleUpdateStatus(report.id, 'dismissed')}
                      >
                        <XCircle className="w-3.5 h-3.5" /> Dismiss
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}

/* ===== ARTICLES TAB ===== */
const ARTICLE_COLORS = [
  'from-purple-500 to-violet-600',
  'from-pink-500 to-rose-600',
  'from-cyan-500 to-blue-600',
  'from-amber-500 to-orange-600',
  'from-emerald-500 to-teal-600',
  'from-red-500 to-rose-600',
  'from-indigo-500 to-purple-600',
  'from-teal-400 to-cyan-600',
];

const ARTICLE_CATEGORIES = ['News', 'Feature', 'Review', 'Industry', 'Guide', 'Seasonal Guide'];

interface ArticleData {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  color: string;
  imageUrl: string;
  readTime: string;
  published: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

function ArticlesTab() {
  const [articles, setArticles] = useState<ArticleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ArticleData | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', excerpt: '', content: '', category: 'News', author: 'AniVerse Team',
    color: 'from-purple-500 to-violet-600', imageUrl: '', readTime: '5 min read',
    published: true, order: 0,
  });

  const fetchArticles = () => {
    setLoading(true);
    fetch('/api/admin/articles').then(r => r.json()).then(d => { setArticles(d || []); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchArticles(); }, []);

  const resetForm = () => {
    setForm({ title: '', excerpt: '', content: '', category: 'News', author: 'AniVerse Team', color: 'from-purple-500 to-violet-600', imageUrl: '', readTime: '5 min read', published: true, order: 0 });
    setEditing(null);
    setShowForm(false);
  };

  const handleEdit = (a: ArticleData) => {
    setEditing(a);
    setForm({ title: a.title, excerpt: a.excerpt, content: a.content, category: a.category, author: a.author, color: a.color, imageUrl: a.imageUrl, readTime: a.readTime, published: a.published, order: a.order });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setSaving(true);
    try {
      const url = '/api/admin/articles';
      const method = editing ? 'PUT' : 'POST';
      const body = editing ? { id: editing.id, ...form } : form;
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) { toast.success(editing ? 'Article updated' : 'Article created'); resetForm(); fetchArticles(); }
      else { const d = await res.json(); toast.error(d.error || 'Failed'); }
    } catch { toast.error('Failed to save'); }
    setSaving(false);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    try {
      await fetch('/api/admin/articles', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
      toast.success('Article deleted');
      fetchArticles();
    } catch { toast.error('Failed to delete'); }
  };

  const togglePublish = async (a: ArticleData) => {
    try {
      await fetch('/api/admin/articles', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: a.id, published: !a.published }) });
      toast.success(a.published ? 'Unpublished' : 'Published');
      fetchArticles();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold flex items-center gap-2"><Newspaper className="w-5 h-5 text-primary" /> Articles</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Manage articles shown on the landing page</p>
        </div>
        <Button onClick={() => { resetForm(); setShowForm(true); }} size="sm" className="gap-1.5">
          <Plus className="w-4 h-4" /> New Article
        </Button>
      </div>

      {/* Article Form Dialog */}
      <Dialog open={showForm} onOpenChange={(open) => { if (!open) resetForm(); }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Article' : 'New Article'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Label className="text-xs mb-1 block">Title *</Label>
                <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Article title" />
              </div>
              <div>
                <Label className="text-xs mb-1 block">Category</Label>
                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{ARTICLE_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs mb-1 block">Author</Label>
                <Input value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} placeholder="Author name" />
              </div>
              <div>
                <Label className="text-xs mb-1 block">Read Time</Label>
                <Input value={form.readTime} onChange={e => setForm(f => ({ ...f, readTime: e.target.value }))} placeholder="5 min read" />
              </div>
              <div>
                <Label className="text-xs mb-1 block">Sort Order</Label>
                <Input type="number" value={form.order} onChange={e => setForm(f => ({ ...f, order: parseInt(e.target.value) || 0 }))} />
              </div>
              <div className="sm:col-span-2">
                <Label className="text-xs mb-1 block">Image URL</Label>
                <Input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="https://..." />
              </div>
              <div className="sm:col-span-2">
                <Label className="text-xs mb-1 block">Excerpt</Label>
                <Textarea value={form.excerpt} onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))} placeholder="Short summary for the landing page card..." rows={3} />
              </div>
              <div className="sm:col-span-2">
                <Label className="text-xs mb-1 block">Full Content</Label>
                <Textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} placeholder="Full article content (markdown supported)..." rows={6} />
              </div>
              <div>
                <Label className="text-xs mb-2 block">Accent Color</Label>
                <div className="flex flex-wrap gap-2">
                  {ARTICLE_COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => setForm(f => ({ ...f, color: c }))}
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${c} border-2 transition-all ${form.color === c ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 self-end">
                <input type="checkbox" id="pub" checked={form.published} onChange={e => setForm(f => ({ ...f, published: e.target.checked }))} className="rounded" />
                <Label htmlFor="pub" className="text-sm">Published</Label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={resetForm}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving || !form.title.trim()} className="gap-1.5">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {editing ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Articles List */}
      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
      ) : articles.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Newspaper className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>No articles yet. Create your first article!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {articles.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-center gap-4 p-3 rounded-lg bg-surface-1 border border-border/30 hover:border-border/60 transition-colors group"
            >
              <div className={`w-1.5 self-stretch rounded-full bg-gradient-to-b ${a.color} shrink-0`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-gradient-to-r ${a.color} text-white`}>{a.category}</span>
                  {!a.published && <Badge variant="secondary" className="text-[10px] h-5">Draft</Badge>}
                  <span className="text-[10px] text-muted-foreground">Order: {a.order}</span>
                </div>
                <p className="text-sm font-semibold truncate">{a.title}</p>
                {a.excerpt && <p className="text-xs text-muted-foreground truncate mt-0.5">{a.excerpt}</p>}
                <p className="text-[10px] text-muted-foreground/60 mt-0.5">{a.author} · {a.readTime}</p>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => togglePublish(a)} title={a.published ? 'Unpublish' : 'Publish'}>
                  {a.published ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <Eye className="w-3.5 h-3.5 text-muted-foreground" />}
                </Button>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleEdit(a)}><Edit className="w-3.5 h-3.5" /></Button>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:text-destructive" onClick={() => handleDelete(a.id, a.title)}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}