'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from '@/store/router';
import { useAuth } from '@/store/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { NotificationPanel } from '@/components/layout/NotificationPanel';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Search, Bell, Menu, User, Settings, Heart, History, Shield, LogOut, Home, Compass, X,
  Flame, Clock, Sparkles, ChevronRight, Calendar, Tag, Crown, Trophy, Sun, Moon, ListVideo,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SearchAutocomplete } from '@/components/search/SearchAutocomplete';

export default function Navbar() {
  const { route, navigate } = useRouter();
  const { user, isAuthenticated, notifications, unreadCount, logout, setNotifications, theme, setTheme } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Scroll-aware state
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifications(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetch('/api/auth/session', { headers: { Authorization: `Bearer ${user?.id}` } })
        .then(r => r.json()).then(d => { if (d.notifications) setNotifications(d.notifications); }).catch(() => {});
    }
  }, [isAuthenticated, user?.id, setNotifications]);

  const navItems = [
    { label: 'Home', icon: <Home className="w-4 h-4" />, page: 'home' },
    { label: 'Browse', icon: <Compass className="w-4 h-4" />, page: 'browse' },
    { label: 'Episodes', icon: <ListVideo className="w-4 h-4" />, page: 'episodes' },
    { label: 'Schedule', icon: <Calendar className="w-4 h-4" />, page: 'schedule' },
    { label: 'Genres', icon: <Tag className="w-4 h-4" />, page: 'genres' },
  ];

  const moreItems = [
    { label: 'Trending', icon: <Flame className="w-4 h-4" />, page: 'browse', params: { sort: 'views' } },
    { label: 'Recent', icon: <Clock className="w-4 h-4" />, page: 'browse', params: { sort: 'updatedAt' } },
    { label: 'Leaderboard', icon: <Trophy className="w-4 h-4" />, page: 'leaderboard' },
    { label: 'Pricing', icon: <Crown className="w-4 h-4" />, page: 'pricing' },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 glass-card border-t-0 border-x-0 rounded-none transition-all duration-300 ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
        {/* Mobile Menu */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden text-foreground">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 bg-surface-1 border-border p-0 overflow-hidden">
            {/* Gradient background at top */}
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
            <SheetHeader className="p-4 border-b border-border relative">
              <SheetTitle className="text-2xl font-bold gradient-text">AniVerse</SheetTitle>
            </SheetHeader>
            <ScrollArea className="h-[calc(100vh-80px)]">
              <nav className="p-3 space-y-1 relative">
                {navItems.map((item) => (
                  <Button
                    key={item.label}
                    variant="ghost"
                    className={`w-full justify-start gap-3 ${route.page === item.page ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    onClick={() => navigate({ page: item.page, ...item.params })}
                  >
                    <span className="flex items-center justify-center w-4 h-4">
                      {item.icon}
                    </span>
                    {item.label}
                    {route.page === item.page && (
                      <span className="mobile-nav-active-dot ml-auto" />
                    )}
                  </Button>
                ))}
                <div className="mobile-gradient-separator" />
                {moreItems.map((item) => (
                  <Button
                    key={item.label}
                    variant="ghost"
                    className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground"
                    onClick={() => navigate({ page: item.page, ...item.params })}
                  >
                    {item.icon} {item.label}
                  </Button>
                ))}
                {isAuthenticated && (
                  <>
                    <div className="mobile-gradient-separator" />
                    <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground" onClick={() => navigate({ page: 'profile' })}>
                      <User className="w-4 h-4" /> Profile
                    </Button>
                    <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground" onClick={() => navigate({ page: 'watchlist' })}>
                      <Heart className="w-4 h-4" /> Watchlist
                    </Button>
                    <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground" onClick={() => navigate({ page: 'history' })}>
                      <History className="w-4 h-4" /> History
                    </Button>
                    <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground" onClick={() => navigate({ page: 'settings' })}>
                      <Settings className="w-4 h-4" /> Settings
                    </Button>
                    {user?.role === 'admin' && (
                      <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground" onClick={() => navigate({ page: 'admin' })}>
                        <Shield className="w-4 h-4" /> Admin
                      </Button>
                    )}
                  </>
                )}
              </nav>

              {/* User info section at bottom (if logged in) */}
              {isAuthenticated && user && (
                <div className="mx-3 mb-3 mt-2">
                  <div className="mobile-gradient-separator !my-3" />
                  <div
                    className="rounded-xl p-3 flex items-center gap-3"
                    style={{
                      background: 'var(--glass-bg)',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      border: '1px solid var(--glass-border)',
                    }}
                  >
                    <Avatar className="w-10 h-10 border-2 border-primary/30">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback>{user.username?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{user.username}</p>
                      <Badge
                        variant="outline"
                        className="text-[10px] px-1.5 py-0 h-4 mt-0.5 border-primary/30 text-primary bg-primary/5 capitalize"
                      >
                        {user.role}
                      </Badge>
                    </div>
                  </div>
                </div>
              )}
            </ScrollArea>
          </SheetContent>
        </Sheet>

        {/* Logo */}
        <button className="flex items-center gap-2 shrink-0" onClick={() => navigate({ page: 'home' })}>
          <Sparkles className="w-6 h-6 text-primary logo-sparkle-glow" />
          <span className="text-xl font-bold gradient-text hidden sm:block flex items-center">
            AniVerse
            <span className="live-dot" />
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 ml-4">
          {navItems.map((item) => (
            <Button
              key={item.label}
              variant="ghost"
              size="sm"
              className={`${route.page === item.page ? 'text-primary bg-primary/10 nav-active-bar' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => navigate({ page: item.page, ...item.params })}
            >
              {item.label}
            </Button>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                More <ChevronRight className="w-3 h-3 ml-1 rotate-90" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-surface-2 border-border">
              {moreItems.map((item) => (
                <DropdownMenuItem key={item.label} onClick={() => navigate({ page: item.page, ...item.params })}>
                  {item.icon} <span className="ml-2">{item.label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Search */}
        <div ref={searchRef} className="flex-1 max-w-xl mx-auto relative">
          <div className="relative search-glow rounded-lg border border-border transition-all">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search anime..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); if (!showSearch) setShowSearch(true); }}
              onFocus={() => { if (searchQuery.trim()) setShowSearch(true); }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    navigate({ page: 'browse', tab: undefined });
                    setShowSearch(false);
                  }
                }
              }}
              className="pl-9 pr-9 bg-surface-2 border-transparent focus-visible:ring-0 h-9 text-sm"
            />
            {searchQuery && (
              <button onClick={() => { setSearchQuery(''); setShowSearch(false); }} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>
          <SearchAutocomplete
            value={searchQuery}
            visible={showSearch}
            anchorRef={searchRef}
            onSelect={(anime) => { navigate({ page: 'anime', id: anime.id }); setSearchQuery(''); setShowSearch(false); }}
            onClose={() => setShowSearch(false)}
            onEnterSearch={() => { navigate({ page: 'browse' }); setShowSearch(false); }}
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="text-muted-foreground hover:text-primary transition-colors"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={theme}
                initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </motion.div>
            </AnimatePresence>
          </Button>
          {isAuthenticated ? (
            <>
              {/* Notifications */}
              <div className="relative">
                <Button variant="ghost" size="icon" onClick={() => setShowNotifications(!showNotifications)} className="relative hover:text-primary transition-colors">
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive text-destructive-foreground rounded-full text-[10px] flex items-center justify-center notification-badge">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Button>
                <NotificationPanel open={showNotifications} onClose={() => setShowNotifications(false)} />
              </div>

              {/* User Menu with rotating gradient ring */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full p-0.5">
                    <div className="avatar-ring-hover">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={user?.avatar} />
                        <AvatarFallback className="bg-surface-2">{user?.username?.charAt(0) || 'U'}</AvatarFallback>
                      </Avatar>
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 bg-surface-2 border-border">
                  <div className="px-2 py-1.5 border-b border-border">
                    <p className="text-sm font-semibold">{user?.username}</p>
                    <p className="text-xs text-muted-foreground">{user?.role}</p>
                  </div>
                  <DropdownMenuItem onClick={() => navigate({ page: 'profile' })}><User className="w-4 h-4 mr-2" />Profile</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate({ page: 'watchlist' })}><Heart className="w-4 h-4 mr-2" />Watchlist</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate({ page: 'history' })}><History className="w-4 h-4 mr-2" />History</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate({ page: 'settings' })}><Settings className="w-4 h-4 mr-2" />Settings</DropdownMenuItem>
                  {user?.role === 'admin' && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate({ page: 'admin' })}><Shield className="w-4 h-4 mr-2" />Admin Panel</DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-destructive"><LogOut className="w-4 h-4 mr-2" />Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="hidden sm:block" onClick={() => navigate({ page: 'login' })}>Login</Button>
              <Button size="sm" className="bg-gradient-to-r from-primary to-pink-500 hover:from-primary/90 hover:to-pink-500/90 text-white" onClick={() => navigate({ page: 'register' })}>Sign Up</Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}