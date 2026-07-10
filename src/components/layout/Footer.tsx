'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { useRouter } from '@/store/router';
import {
  Sparkles,
  Github,
  Twitter,
  MessageCircle,
  ChevronRight,
  ChevronUp,
  Users,
  Mail,
  Globe,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const socialLinks = [
  { icon: Twitter, label: 'Twitter / X', href: '#' },
  { icon: MessageCircle, label: 'Discord', href: '#' },
  { icon: Github, label: 'GitHub', href: '#' },
];

const browseLinks = [
  { label: 'Browse Anime', page: 'browse' as const },
  { label: 'Trending', page: 'browse' as const, tab: 'trending' as const },
  { label: 'Recently Added', page: 'browse' as const, tab: 'recent' as const },
  { label: 'Top Rated', page: 'browse' as const, tab: 'top' as const },
];

const communityLinks = [
  { label: 'Schedule', page: 'schedule' as const },
  { label: 'Genres', page: 'genres' as const },
  { label: 'Leaderboard', page: 'leaderboard' as const },
  { label: 'Pricing', page: 'pricing' as const },
];

const legalLinks = [
  { label: 'Terms of Service', page: 'terms' as const },
  { label: 'Privacy Policy', page: 'privacy' as const },
  { label: 'Contact Us', page: 'contact' as const },
  { label: 'About Us', page: 'about' as const },
  { label: 'FAQ', page: 'about' as const },
];

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export default function Footer() {
  const { navigate } = useRouter();
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your email address');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error('Please enter a valid email address');
      return;
    }
    setSubscribing(true);
    setTimeout(() => {
      setSubscribing(false);
      setEmail('');
      toast.success('Subscribed successfully! 🎉');
    }, 600);
  };

  const renderLink = (label: string, onClick: () => void) => (
    <button onClick={onClick} className="footer-link">
      {label}
      <ChevronRight className="arrow-icon w-3 h-3" />
    </button>
  );

  return (
    <>
      <footer className="mt-auto relative overflow-hidden">
        {/* Gradient top border */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent z-10" />

        {/* Decorative gradient orbs */}
        <div className="footer-orb footer-orb-purple w-64 h-64 -top-32 -left-32 absolute" />
        <div className="footer-orb footer-orb-pink w-48 h-48 -bottom-24 -right-24 absolute" />
        <div className="footer-orb footer-orb-cyan w-40 h-40 top-1/3 -right-20 absolute opacity-10" />

        {/* Noise overlay */}
        <div className="noise-bg absolute inset-0 pointer-events-none z-[1]" />

        {/* Glass background */}
        <div className="footer-glass absolute inset-0 z-0" />

        {/* Main content */}
        <div className="relative z-[2] max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-6">
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10"
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-50px' }}
          >
            {/* Column 1: Brand */}
            <motion.div variants={fadeInUp} className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-primary" />
                <span className="text-xl font-bold gradient-text">AniVerse</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5 max-w-xs">
                Your ultimate anime streaming destination
              </p>
              <div className="flex items-center gap-3 mb-5">
                {socialLinks.map(({ icon: Icon, label }) => (
                  <Tooltip key={label}>
                    <TooltipTrigger asChild>
                      <button
                        className="w-9 h-9 rounded-lg bg-surface-3/60 hover:bg-primary/20 hover:text-primary flex items-center justify-center hover-lift-glow"
                        aria-label={label}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      {label}
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
              <p className="text-xs text-muted-foreground/60">
                © 2025 AniVerse
              </p>
            </motion.div>

            {/* Column 2: Quick Links */}
            <motion.div variants={fadeInUp}>
              <h3 className="font-semibold text-sm mb-5 text-foreground gradient-accent-bar">
                Quick Links
              </h3>
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground/70 uppercase tracking-wider mb-2">Browse</p>
                <ul className="space-y-2">
                  {browseLinks.map((link) => (
                    <li key={link.label}>
                      {renderLink(link.label, () =>
                        navigate({ page: link.page, tab: link.tab })
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1 mt-5">
                <p className="text-xs font-medium text-muted-foreground/70 uppercase tracking-wider mb-2">Community</p>
                <ul className="space-y-2">
                  {communityLinks.map((link) => (
                    <li key={link.label}>
                      {renderLink(link.label, () =>
                        navigate({ page: link.page })
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            {/* Column 3: Legal & Support */}
            <motion.div variants={fadeInUp}>
              <h3 className="font-semibold text-sm mb-5 text-foreground gradient-accent-bar">
                Legal &amp; Support
              </h3>
              <ul className="space-y-2">
                {legalLinks.map((link) => (
                  <li key={link.label}>
                    {renderLink(link.label, () =>
                      navigate({ page: link.page })
                    )}
                  </li>
                ))}
              </ul>

              {/* Status indicator */}
              <div className="mt-6 flex items-center gap-2">
                <span className="status-dot w-2 h-2 rounded-full bg-emerald-500 inline-block shrink-0" />
                <span className="text-xs text-muted-foreground">
                  All systems operational
                </span>
              </div>
            </motion.div>

            {/* Column 4: Newsletter Signup */}
            <motion.div variants={fadeInUp}>
              <h3 className="font-semibold text-sm mb-2 text-foreground gradient-accent-bar">
                <span className="gradient-text-secondary">Stay Updated</span>
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Get notified about new anime and features
              </p>
              <form onSubmit={handleSubscribe} className="flex flex-col gap-2.5">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50 pointer-events-none" />
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="newsletter-input h-9 pl-9 bg-surface-2/80 border-border/50 text-sm placeholder:text-muted-foreground/40"
                      disabled={subscribing}
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={subscribing}
                    className="btn-gradient h-9 px-4 text-sm font-medium shrink-0"
                  >
                    {subscribing ? (
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      </span>
                    ) : (
                      'Subscribe'
                    )}
                  </Button>
                </div>
              </form>
              <p className="text-[11px] text-muted-foreground/50 mt-2">
                No spam, unsubscribe anytime
              </p>

              {/* Social proof */}
              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground/60">
                <Users className="w-3.5 h-3.5" />
                <span>Join 10,000+ otaku</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Bottom Bar */}
          <div className="footer-bottom-border mt-10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground/60">
              Made with <span className="text-pink-500">💜</span> by AniVerse Team
            </p>
            <div className="flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-muted-foreground/50" />
              <Select defaultValue="en">
                <SelectTrigger className="h-7 w-auto bg-transparent border-border/40 text-xs text-muted-foreground/70 px-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="ja">日本語</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </footer>

      {/* Back to Top Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 flex items-center justify-center transition-all duration-200 hover:scale-110 hover:shadow-xl hover:shadow-primary/30"
            aria-label="Back to top"
          >
            <ChevronUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}