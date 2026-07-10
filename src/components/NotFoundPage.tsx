'use client';

import { useRouter } from '@/store/router';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Home, Search, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  const { navigate, goBack } = useRouter();

  return (
    <div className="min-h-screen pt-20 flex items-center justify-center relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{ y: [-20, 20, -20], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-[10%] w-32 h-32 rounded-full bg-primary/5 blur-3xl"
        />
        <motion.div
          animate={{ y: [20, -20, 20], rotate: [0, -5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/4 right-[15%] w-40 h-40 rounded-full bg-pink-500/5 blur-3xl"
        />
        <motion.div
          animate={{ y: [-15, 15, -15] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-cyan-500/3 blur-3xl"
        />
      </div>

      <div className="relative z-10 text-center px-4">
        {/* Anime character silhouette */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="mb-8"
        >
          <div className="relative inline-block">
            {/* Glowing orb behind the number */}
            <div className="absolute inset-0 blur-3xl bg-gradient-to-r from-primary/30 to-pink-500/30 rounded-full scale-150" />
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="relative text-[120px] md:text-[180px] font-black leading-none gradient-text select-none"
            >
              404
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h1 className="text-2xl md:text-3xl font-bold mb-3">
            Lost in the <span className="gradient-text">Anime Verse</span>?
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto mb-8 leading-relaxed">
            The page you&apos;re looking for has been transported to another dimension. 
            It might have been moved, deleted, or never existed in this timeline.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <Button
            size="lg"
            className="bg-gradient-to-r from-primary to-pink-500 hover:from-primary/90 hover:to-pink-500/90 text-white gap-2 shadow-lg shadow-primary/25 w-full sm:w-auto"
            onClick={() => navigate({ page: 'home' })}
          >
            <Home className="w-4 h-4" /> Go Home
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-primary/50 hover:bg-primary/10 gap-2 w-full sm:w-auto"
            onClick={() => navigate({ page: 'browse' })}
          >
            <Search className="w-4 h-4" /> Browse Anime
          </Button>
          <Button
            size="lg"
            variant="ghost"
            className="gap-2 text-muted-foreground w-full sm:w-auto"
            onClick={goBack}
          >
            <ArrowLeft className="w-4 h-4" /> Go Back
          </Button>
        </motion.div>

        {/* Fun anime quote */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-xs text-muted-foreground/60 italic"
        >
          &quot;Even if we forget the faces of our friends, we will never forget the bonds carved into our souls.&quot;
          <br />
          <span className="not-italic">— Ichigo Kurosaki, Bleach</span>
        </motion.p>
      </div>
    </div>
  );
}