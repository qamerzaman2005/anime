'use client';

import { useEffect, useState } from 'react';
import { useRouter } from '@/store/router';
import { useAuth } from '@/store/auth';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroBanner from '@/components/home/HeroBanner';
import ContinueWatching from '@/components/home/ContinueWatching';
import { TrendingSection, RecentlyAdded, TopRatedSection, SeasonalSection } from '@/components/home/Sections';
import LatestEpisodes from '@/components/home/LatestEpisodes';
import BrowsePage from '@/components/anime/BrowsePage';
import AnimeDetailPage from '@/components/anime/AnimeDetailPage';
import WatchPage from '@/components/player/WatchPage';
import LoginPage from '@/components/auth/LoginPage';
import RegisterPage from '@/components/auth/RegisterPage';
import { ProfilePage, SettingsPage, HistoryPage } from '@/components/profile/ProfilePages';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { TermsPage, PrivacyPage, ContactPage, AboutPage } from '@/components/StaticPages';
import { AnnouncementBanner } from '@/components/layout/AnnouncementBanner';
import NotFoundPage from '@/components/NotFoundPage';
import ServerErrorPage from '@/components/ServerErrorPage';
import PricingPage from '@/components/PricingPage';
import SchedulePage from '@/components/SchedulePage';
import GenresPage from '@/components/GenresPage';
import SurpriseMe from '@/components/home/SurpriseMe';
import LeaderboardPage from '@/components/LeaderboardPage';
import EpisodesPage from '@/components/EpisodesPage';
import KeyboardShortcuts from '@/components/KeyboardShortcuts';
import OnboardingModal from '@/components/OnboardingModal';
import FeaturedSpotlight from '@/components/home/FeaturedSpotlight';
import LoadingScreen from '@/components/layout/LoadingScreen';
import LandingPage from '@/components/LandingPage';
import { AnimatePresence, motion } from 'framer-motion';

function PageRouter() {
  const { route } = useRouter();

  const isWatchPage = route.page === 'watch';
  const isAuthPage = route.page === 'login' || route.page === 'register';
  const isLandingPage = route.page === 'landing';

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${route.page}-${route.id || ''}-${route.episodeNumber || ''}`}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
      >
        {isLandingPage ? (
          <LandingPage />
        ) : isWatchPage ? (
          <WatchPage />
        ) : isAuthPage ? (
          route.page === 'login' ? <LoginPage /> : <RegisterPage />
        ) : (
          <main className="flex-1">
            {route.page === 'home' && <HomePage />}
            {route.page === 'browse' && <BrowsePage />}
            {route.page === 'anime' && route.id && <AnimeDetailPage />}
            {route.page === 'profile' && <ProfilePage />}
            {route.page === 'settings' && <SettingsPage />}
            {route.page === 'watchlist' && <ProfilePage />}
            {route.page === 'history' && <HistoryPage />}
            {route.page === 'admin' && <AdminDashboard />}
            {route.page === 'terms' && <TermsPage />}
            {route.page === 'privacy' && <PrivacyPage />}
            {route.page === 'contact' && <ContactPage />}
            {route.page === 'about' && <AboutPage />}
            {route.page === 'pricing' && <PricingPage />}
            {route.page === 'schedule' && <SchedulePage />}
            {route.page === 'genres' && <GenresPage />}
            {route.page === 'leaderboard' && <LeaderboardPage />}
            {route.page === 'episodes' && <EpisodesPage />}
            {route.page === 'server-error' && <ServerErrorPage />}
            {route.page !== 'home' && route.page !== 'browse' && route.page !== 'anime' && route.page !== 'profile' && route.page !== 'watchlist' && route.page !== 'history' && route.page !== 'admin' && route.page !== 'pricing' && route.page !== 'schedule' && route.page !== 'genres' && route.page !== 'leaderboard' && route.page !== 'episodes' && route.page !== 'server-error' && !isAuthPage && !isWatchPage && (
              <NotFoundPage />
            )}
          </main>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

function HomePage() {
  return (
    <div className="min-h-screen">
      <HeroBanner />
      {/* Decorative gradient line separator with diamond */}
      <div className="relative flex items-center justify-center py-2">
        <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-neon-purple/40 to-transparent" />
        <div className="relative z-10 w-2.5 h-2.5 rotate-45 bg-gradient-to-br from-neon-purple to-neon-pink shadow-[0_0_10px_rgba(139,92,246,0.5)]" />
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
          <div className="space-y-10 min-w-0">
            <ContinueWatching />
            <FeaturedSpotlight />
            <TrendingSection />
            <LatestEpisodes />
            <SeasonalSection />
            <RecentlyAdded />
            <TopRatedSection />
          </div>
          <div className="space-y-6 hidden lg:block">
            <SurpriseMe />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const { route, navigate } = useRouter();
  const { user, isAuthenticated, setUser, setNotifications, theme } = useAuth();
  const [initialized, setInitialized] = useState(false);
  const isWatchPage = route.page === 'watch';
  const isAuthPage = route.page === 'login' || route.page === 'register';
  const isLandingPage = route.page === 'landing';

  // Restore session and apply theme on mount
  useEffect(() => {
    // Apply theme from store
    document.documentElement.classList.toggle('light', theme === 'light');

    const savedUser = localStorage.getItem('aniverse_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        // Fetch notifications
        fetch('/api/auth/session', { headers: { Authorization: `Bearer ${parsed.id}` } })
          .then(r => r.json())
          .then(d => { if (d.notifications) setNotifications(d.notifications); })
          .catch(() => {});
      } catch { /* ignore */ }
    }
    setInitialized(true);
  }, []);

  // Save user to localStorage when it changes
  useEffect(() => {
    if (user) {
      localStorage.setItem('aniverse_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('aniverse_user');
    }
  }, [user]);

  // Keyboard shortcut: Escape to go back
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && route.page !== 'home') {
        const { goBack } = useRouter.getState();
        goBack();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [route.page]);

  if (!initialized) {
    return <LoadingScreen message="Loading AniVerse" />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Announcement Banner - hidden on landing page */}
      {!isLandingPage && <AnnouncementBanner />}

      {/* Navbar - hidden on landing/watch/auth pages */}
      {!isLandingPage && !isWatchPage && <Navbar />}

      {/* Main content */}
      <PageRouter />

      {/* Keyboard shortcuts overlay */}
      {!isLandingPage && <KeyboardShortcuts />}

      {/* Onboarding modal (first visit only) */}
      {!isLandingPage && <OnboardingModal />}

      {/* Shortcut hint */}
      {!isLandingPage && (
      <div className="fixed bottom-20 right-4 z-30 hidden lg:block pointer-events-none">
        <div className="text-[10px] text-muted-foreground/30 flex items-center gap-1">
          <kbd className="px-1 py-0.5 rounded bg-surface-3/50 border border-border/30 font-mono">?</kbd>
          <span>shortcuts</span>
        </div>
      </div>
      )}

      {/* Footer - hidden on watch/auth pages */}
      {!isLandingPage && !isWatchPage && !isAuthPage && <Footer />}
    </div>
  );
}