'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
}

export default function LoadingScreen({ message = 'Loading...' }: LoadingScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden noise-bg">
      {/* Floating particles */}
      <div className="particle" style={{ '--p-size': '6px', '--p-opacity': '0.3', '--p-duration': '10s', '--p-delay': '0s', '--p-drift-y': '-40px', '--p-drift-x': '30px', left: '15%', top: '20%', background: 'var(--neon-purple)' } as React.CSSProperties} />
      <div className="particle" style={{ '--p-size': '4px', '--p-opacity': '0.25', '--p-duration': '14s', '--p-delay': '2s', '--p-drift-y': '-30px', '--p-drift-x': '-25px', left: '75%', top: '35%', background: 'var(--neon-pink)' } as React.CSSProperties} />
      <div className="particle" style={{ '--p-size': '5px', '--p-opacity': '0.2', '--p-duration': '12s', '--p-delay': '4s', '--p-drift-y': '-35px', '--p-drift-x': '20px', left: '40%', top: '70%', background: 'var(--neon-cyan)' } as React.CSSProperties} />
      <div className="particle" style={{ '--p-size': '3px', '--p-opacity': '0.35', '--p-duration': '16s', '--p-delay': '1s', '--p-drift-y': '-25px', '--p-drift-x': '-15px', left: '85%', top: '65%', background: 'var(--neon-purple)' } as React.CSSProperties} />

      <div className="text-center relative z-10">
        <motion.div
          animate={{ rotate: 360, scale: [1, 1.1, 1] }}
          transition={{ rotate: { duration: 3, repeat: Infinity, ease: 'linear' }, scale: { duration: 2, repeat: Infinity, ease: 'easeInOut' } }}
          className="inline-block mb-6"
        >
          <Sparkles className="w-12 h-12 text-primary drop-shadow-[0_0_15px_rgba(139,92,246,0.5)]" />
        </motion.div>

        <h1 className="text-3xl font-bold gradient-text mb-4">AniVerse</h1>

        <p className="text-muted-foreground text-sm loading-dots">
          <span>{message}</span>
        </p>
      </div>
    </div>
  );
}