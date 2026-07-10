'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Film, Search, ListChecks } from 'lucide-react';

const features = [
  {
    icon: Film,
    emoji: '🎬',
    title: 'Thousands of Anime',
    description: 'Browse our extensive library',
  },
  {
    icon: Search,
    emoji: '🔍',
    title: 'Smart Search',
    description: 'Find your next favorite instantly',
  },
  {
    icon: ListChecks,
    emoji: '📋',
    title: 'Track Progress',
    description: 'Keep your watchlist organized',
  },
];

export default function OnboardingModal() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onboarded = localStorage.getItem('aniverse_onboarded');
    if (!onboarded) {
      setShow(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('aniverse_onboarded', 'true');
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={handleDismiss}
        >
          <motion.div
            className="relative w-full max-w-lg rounded-xl p-6 sm:p-8 onboarding-modal-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={handleDismiss}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Close onboarding"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex flex-col items-center text-center mb-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-purple to-neon-pink flex items-center justify-center mb-4 shadow-lg shadow-neon-purple/20 float-animation">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-2 gradient-text">
                Welcome to AniVerse!
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base">
                Your ultimate anime streaming destination
              </p>
            </div>

            {/* Feature cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
              {features.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  className="glass-card glass-card-hover hover-lift p-4 text-center cursor-default"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.1, duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                >
                  <div className="text-2xl mb-2">{feature.emoji}</div>
                  <div className="w-9 h-9 rounded-lg bg-neon-purple/10 flex items-center justify-center mx-auto mb-2">
                    <feature.icon className="w-4 h-4 text-neon-purple" />
                  </div>
                  <h3 className="text-sm font-semibold mb-1">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Get Started button */}
            <motion.button
              className="w-full py-3 rounded-lg bg-gradient-to-r from-neon-purple to-neon-pink text-white font-semibold text-sm btn-gradient hover-glow transition-all"
              onClick={handleDismiss}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.3 }}
            >
              Get Started
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}