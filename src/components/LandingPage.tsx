'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from '@/store/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ChevronRight, BookOpen, ArrowRight,
  Facebook, Twitter, Linkedin, MessageCircle, Send,
  Info, Grid3X3, Star, Eye, Clock, Flame, Users,
} from 'lucide-react';
import type { Anime } from '@/types';

interface ArticleData {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  color: string;
  readTime: string;
  createdAt: string;
}

const NAV_LINKS = [
  { label: 'Home', action: 'home' as const },
  { label: 'Trending', action: 'trending' as const },
  { label: 'New Release', action: 'new' as const },
  { label: 'Recent Update', action: 'recent' as const },
];

export default function LandingPage() {
  const { navigate } = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchResults, setSearchResults] = useState<Anime[]>([]);
  const [totalViews, setTotalViews] = useState(0);
  const [totalAnime, setTotalAnime] = useState(0);
  const [articles, setArticles] = useState<ArticleData[]>([]);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Fetch a featured anime + articles
  useEffect(() => {
    Promise.all([
      fetch('/api/anime?limit=100').then(r => r.json()),
      fetch('/api/articles').then(r => r.json()),
    ]).then(([all, arts]) => {
      const animeList = all.data || [];
      setTotalAnime(animeList.length);
      setTotalViews(animeList.reduce((s: number, a: Anime) => s + (a.views || 0), 0));
      setArticles(arts || []);
    }).catch(() => {});
  }, []);

  // Search with debounce
  const handleSearch = useCallback((q: string) => {
    setSearchQuery(q);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (!q.trim()) { setSearchResults([]); return; }
    searchTimerRef.current = setTimeout(() => {
      fetch(`/api/anime?search=${encodeURIComponent(q)}&limit=8`)
        .then(r => r.json())
        .then(d => setSearchResults(d.data || []))
        .catch(() => {});
    }, 300);
  }, []);

  const enterSite = () => navigate({ page: 'home' });
  const goAnime = (id: string) => { setSearchResults([]); setSearchQuery(''); navigate({ page: 'anime', id }); };
  const handleNavClick = (action: string) => {
    navigate({ page: 'home' });
  };

  const fadeIn = (delay: number) => ({
    initial: { y: 20, opacity: 0 } as const,
    animate: loaded ? { y: 0, opacity: 1 } : {},
    transition: { duration: 0.5, delay } as const,
  });

  return (
    <div className="min-h-screen bg-[#050508] flex flex-col">
      {/* ===== HEADER ===== */}
      <motion.header
        {...fadeIn(0)}
        className="w-full pt-8 pb-4 px-4"
      >
        {/* Logo */}
        <div className="text-center mb-6">
          <h1
            className="text-3xl sm:text-4xl font-black tracking-tight cursor-pointer inline-block"
            onClick={enterSite}
          >
            <span className="text-white">Ani</span>
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Verse</span>
          </h1>
        </div>

        {/* Navigation */}
        <nav className="flex items-center justify-center gap-4 sm:gap-6 mb-6">
          {NAV_LINKS.map(link => (
            <button
              key={link.label}
              onClick={() => handleNavClick(link.action)}
              className="text-sm sm:text-base text-white/70 hover:text-white transition-colors font-medium"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto relative">
          <div className={`flex items-center bg-[#1a1a2e] border rounded-full transition-all duration-300 h-11 sm:h-12 ${searchFocused ? 'border-purple-500/50 shadow-[0_0_20px_rgba(139,92,246,0.12)]' : 'border-white/10'}`}>
            <Search className="absolute left-4 w-4 h-4 sm:w-5 sm:h-5 text-white/30 pointer-events-none" />
            <input
              type="text"
              placeholder="Search anime online..."
              value={searchQuery}
              onChange={e => handleSearch(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
              onKeyDown={e => { if (e.key === 'Enter' && searchQuery.trim()) navigate({ page: 'browse' }); }}
              className="flex-1 h-full pl-11 sm:pl-12 pr-24 sm:pr-28 bg-transparent text-sm sm:text-base text-white placeholder:text-white/25 focus:outline-none rounded-full"
            />
            <div className="absolute right-1.5 flex items-center gap-1.5">
              <button
                onClick={() => navigate({ page: 'browse' })}
                className="h-8 sm:h-9 px-3 sm:px-4 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 border border-white/10"
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Quick Access</span>
              </button>
            </div>
          </div>

          {/* Search Results Dropdown */}
          <AnimatePresence>
            {searchResults.length > 0 && searchFocused && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="absolute top-full mt-2 left-0 right-0 bg-[#12121f] border border-white/10 rounded-xl shadow-2xl shadow-black/60 overflow-hidden z-50"
              >
                {searchResults.map(a => (
                  <button
                    key={a.id}
                    onClick={() => goAnime(a.id)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
                  >
                    <img src={a.posterUrl} alt="" className="w-8 h-11 rounded object-cover bg-white/5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">{a.title}</p>
                      <p className="text-[11px] text-white/40 flex items-center gap-2 mt-0.5">
                        {a.type && <span>{a.type}</span>}
                        {a.rating > 0 && <span className="flex items-center gap-0.5"><Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />{a.rating.toFixed(1)}</span>}
                      </p>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-white/20 shrink-0" />
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* ===== ENTER BUTTON ===== */}
      <motion.section
        {...fadeIn(0.15)}
        className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12"
      >
        <motion.button
          onClick={enterSite}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className="group relative px-8 py-3.5 sm:px-10 sm:py-4 rounded-full text-white font-semibold text-sm sm:text-base overflow-hidden transition-shadow duration-300 hover:shadow-[0_0_40px_rgba(139,92,246,0.3)]"
        >
          <span className="absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 opacity-90 group-hover:opacity-100 transition-opacity" />
          <span className="relative flex items-center gap-2.5">
            Enter Website
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </span>
        </motion.button>
      </motion.section>

      {/* ===== ARTICLES SECTION ===== */}
      {articles.length > 0 && (
        <motion.section
          {...fadeIn(0.35)}
          className="px-4 sm:px-6 py-8 sm:py-12 max-w-[1200px] mx-auto w-full"
        >
          <div className="flex items-center gap-2 mb-5">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-bold text-white/80">Latest Articles</h2>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white/5 text-white/40">{articles.length}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {articles.map((article, i) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="group rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/10 overflow-hidden transition-all"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className={`sm:w-1.5 bg-gradient-to-b ${article.color} h-1 sm:h-auto shrink-0`} />
                  <div className="flex-1 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-gradient-to-r ${article.color} text-white`}>
                        {article.category}
                      </span>
                      <span className="text-[10px] text-white/25 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        {article.readTime}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-white/80 group-hover:text-white/95 transition-colors line-clamp-2 leading-snug">
                      {article.title}
                    </h3>
                    {article.excerpt && (
                      <p className="text-xs text-white/30 mt-1.5 line-clamp-2 leading-relaxed">{article.excerpt}</p>
                    )}
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-[10px] text-white/20 flex items-center gap-1.5">
                        <Users className="w-3 h-3" />
                        {article.author}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.section>
      )}

      {/* ===== SHARING SECTION ===== */}
      <motion.section
        {...fadeIn(0.4)}
        className="px-4 py-6 sm:py-8"
      >
        <div className="max-w-2xl mx-auto text-center space-y-4">
          {/* Share prompt */}
          <div className="flex items-center justify-center gap-2 text-white/30 text-xs sm:text-sm">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>If you enjoy the website, please consider sharing it with your friends. Thank you!</span>
          </div>

          {/* Share buttons */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            <ShareButton icon={<Facebook className="w-3.5 h-3.5" />} label="Share" color="bg-[#1877F2]" />
            <ShareButton icon={<Twitter className="w-3.5 h-3.5" />} label="Post" color="bg-[#000000] border border-white/20" />
            <ShareButton icon={<Linkedin className="w-3.5 h-3.5" />} label="Share" color="bg-[#0A66C2]" />
            <ShareButton icon={<MessageCircle className="w-3.5 h-3.5" />} label="Share" color="bg-[#FF4500]" />
            <ShareButton icon={<Send className="w-3.5 h-3.5" />} label="Share" color="bg-[#25D366]" />
            <ShareButton icon={<Send className="w-3.5 h-3.5" />} label="Share" color="bg-[#0088CC]" />
          </div>

          {/* Share count */}
          <p className="text-white/20 text-xs">
            {totalViews > 0 ? `${(totalViews / 1000).toFixed(1)}k` : '40.2k'} Views
          </p>
        </div>
      </motion.section>

      {/* ===== ABOUT SECTION ===== */}
      <motion.section
        {...fadeIn(0.5)}
        className="px-4 sm:px-6 py-8 sm:py-12 max-w-3xl mx-auto"
      >
        <div className="text-center space-y-4">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white leading-tight">
            AniVerse — Watch Anime Online for <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">FREE</span>
          </h2>
          <p className="text-sm sm:text-base text-white/40 leading-relaxed max-w-2xl mx-auto">
            AniVerse is a free anime streaming site where you can watch English Subbed and Dubbed anime online. No ads, no pop-ups — just a clean and fast anime streaming experience built by anime fans, for anime fans. Since 2025, we&apos;ve been dedicated to providing the best possible anime watching experience with HD quality video, a massive library of titles, and new episodes added daily.
          </p>
          <div className="flex items-center justify-center gap-4 sm:gap-6 pt-2">
            <StatItem icon={<Flame className="w-4 h-4 text-orange-400" />} value={totalAnime > 0 ? `${totalAnime}+` : '500+'} label="Anime Titles" />
            <StatItem icon={<Eye className="w-4 h-4 text-cyan-400" />} value={totalViews > 0 ? `${(totalViews / 1000).toFixed(0)}k` : '100k+'} label="Daily Views" />
            <StatItem icon={<Clock className="w-4 h-4 text-emerald-400" />} value="HD" label="Quality" />
          </div>
        </div>
      </motion.section>

      {/* ===== FOOTER ===== */}
      <motion.footer
        {...fadeIn(0.6)}
        className="border-t border-white/5 py-6 px-4 mt-auto"
      >
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/20">
          <span>© 2025 AniVerse. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <button onClick={enterSite} className="hover:text-white/50 transition-colors">Home</button>
            <button onClick={enterSite} className="hover:text-white/50 transition-colors">Browse</button>
            <button onClick={enterSite} className="hover:text-white/50 transition-colors">Contact</button>
          </div>
        </div>
      </motion.footer>
    </div>
  );
}

/* ================================================================
   SMALL COMPONENTS
   ================================================================ */
function ShareButton({ icon, label, color }: { icon: React.ReactNode; label: string; color: string }) {
  const [shared, setShared] = useState(false);

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {}
  };

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-white text-xs font-medium transition-all hover:opacity-90 hover:scale-105 active:scale-95 ${color}`}
    >
      {icon}
      <span className="hidden sm:inline">{shared ? 'Copied!' : label}</span>
    </button>
  );
}

function StatItem({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      {icon}
      <span className="text-sm sm:text-base font-bold text-white">{value}</span>
      <span className="text-[11px] text-white/30">{label}</span>
    </div>
  );
}