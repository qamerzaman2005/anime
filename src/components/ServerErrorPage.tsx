'use client';

import { motion } from 'framer-motion';
import { useRouter } from '@/store/router';
import { Button } from '@/components/ui/button';
import { Home, RotateCcw, AlertTriangle } from 'lucide-react';

const errorOrbs = [
  { top: '12%', left: '10%', size: 80, color: 'bg-red-500/10', duration: 14, delay: 0, driftX: 30, driftY: -40 },
  { top: '20%', left: '80%', size: 60, color: 'bg-pink-500/8', duration: 11, delay: 1.5, driftX: -25, driftY: -30 },
  { top: '65%', left: '15%', size: 100, color: 'bg-primary/8', duration: 16, delay: 3, driftX: 35, driftY: -50 },
  { top: '70%', left: '85%', size: 50, color: 'bg-cyan-400/8', duration: 10, delay: 0.8, driftX: -20, driftY: 20 },
  { top: '40%', left: '50%', size: 70, color: 'bg-red-500/6', duration: 13, delay: 2.2, driftX: 15, driftY: -45 },
  { top: '85%', left: '55%', size: 40, color: 'bg-pink-500/6', duration: 9, delay: 4, driftX: -30, driftY: -25 },
];

const circuitLines = [
  { top: '18%', left: '25%', width: 120, height: 1, color: 'bg-primary/20', duration: 3, delay: 0 },
  { top: '35%', left: '60%', width: 80, height: 1, color: 'bg-cyan-400/15', duration: 4, delay: 1 },
  { top: '72%', left: '30%', width: 100, height: 1, color: 'bg-pink-500/15', duration: 3.5, delay: 2 },
  { top: '55%', left: '75%', width: 60, height: 1, color: 'bg-red-400/15', duration: 2.5, delay: 0.5 },
  { top: '45%', left: '10%', width: 90, height: 1, color: 'bg-primary/15', duration: 3, delay: 1.5 },
];

export default function ServerErrorPage() {
  const { navigate } = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Cyberpunk grid overlay */}
      <div className="absolute inset-0 cyber-grid pointer-events-none" />

      {/* Floating error orbs */}
      {errorOrbs.map((orb, i) => (
        <div
          key={`orb-${i}`}
          className={`particle ${orb.color} blur-xl`}
          style={{
            top: orb.top,
            left: orb.left,
            '--p-size': `${orb.size}px`,
            '--p-opacity': 1,
            '--p-duration': `${orb.duration}s`,
            '--p-delay': `${orb.delay}s`,
            '--p-drift-x': `${orb.driftX}px`,
            '--p-drift-y': `${orb.driftY}px`,
          } as React.CSSProperties}
        />
      ))}

      {/* Circuit line decorations */}
      {circuitLines.map((line, i) => (
        <motion.div
          key={`circuit-${i}`}
          className={`absolute ${line.color} rounded-full`}
          style={{ top: line.top, left: line.left, width: line.width, height: line.height }}
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: line.duration, delay: line.delay, ease: 'easeOut' }}
        />
      ))}

      {/* Main content */}
      <motion.div
        className="relative z-10 text-center max-w-lg"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        {/* 500 Error Number */}
        <div className="relative mb-8">
          <h1
            className="text-[120px] sm:text-[160px] font-black leading-none select-none animate-glitch"
            style={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 40%, #06b6d4 70%, #8b5cf6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 30px rgba(139, 92, 246, 0.3))',
            }}
          >
            500
          </h1>
          {/* Decorative elements around the number */}
          <motion.div
            className="absolute top-1/2 left-0 w-full h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.3), transparent)' }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          />
        </div>

        {/* Alert icon */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-4"
        >
          <AlertTriangle className="w-8 h-8 text-pink-500 mx-auto" style={{ filter: 'drop-shadow(0 0 8px rgba(236, 72, 153, 0.4))' }} />
        </motion.div>

        {/* Title */}
        <motion.h2
          className="text-2xl sm:text-3xl font-bold text-foreground mb-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          Something went wrong on our end
        </motion.h2>

        {/* Subtitle */}
        <motion.p
          className="text-muted-foreground text-sm sm:text-base mb-8 max-w-md mx-auto"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          Our servers are taking an unexpected break. Please try again later.
        </motion.p>

        {/* Action buttons */}
        <motion.div
          className="flex items-center justify-center gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Button
            onClick={() => navigate({ page: 'home' })}
            className="bg-gradient-to-r from-primary to-pink-500 hover:from-primary/90 hover:to-pink-500/90 text-white gap-2"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Button>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            className="border-border/50 hover:border-primary/50 hover:bg-primary/5 gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Retry
          </Button>
        </motion.div>

        {/* Decorative bottom line */}
        <motion.div
          className="mt-12 mx-auto"
          style={{ width: 60, height: 2, background: 'linear-gradient(90deg, var(--neon-purple), var(--neon-pink))', borderRadius: 1 }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        />
      </motion.div>
    </div>
  );
}