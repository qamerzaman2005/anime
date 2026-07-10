'use client';

import { useRouter } from '@/store/router';
import { useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface AnimeRowProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  isLoading?: boolean;
  onSeeAll?: () => void;
}

export function AnimeRow({ title, icon, children, isLoading, onSeeAll }: AnimeRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      const amount = scrollRef.current.clientWidth * 0.8;
      scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
    }
  };

  return (
    <section className="relative overflow-hidden">
      {/* Subtle gradient background strip behind header */}
      <div
        className="absolute inset-x-0 top-0 h-14 -z-10 rounded-lg opacity-40"
        style={{ background: 'linear-gradient(90deg, rgba(139, 92, 246, 0.05) 0%, transparent 50%, rgba(139, 92, 246, 0.03) 100%)' }}
      />

      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          {/* Decorative accent line before title */}
          <div className="w-1 h-6 rounded-full bg-gradient-to-b from-primary to-pink-500" />
          {/* Icon with subtle glow */}
          {icon && (
            <span style={{ filter: 'drop-shadow(0 0 6px rgba(139, 92, 246, 0.4))' }}>
              {icon}
            </span>
          )}
          {/* Title with animated underline */}
          <div className="relative">
            <h2 className="text-xl font-bold">{title}</h2>
            <motion.div
              className="absolute -bottom-1 left-0 h-0.5 rounded-full"
              style={{ background: 'linear-gradient(90deg, var(--neon-purple), var(--neon-pink), transparent)' }}
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
            />
          </div>
        </div>
        {onSeeAll && (
          <Button
            variant="ghost"
            size="sm"
            className="slide-arrow text-muted-foreground hover:text-primary gap-0"
            onClick={onSeeAll}
          >
            See All
            <ArrowRight className="w-3.5 h-3.5 arrow-icon ml-0" />
          </Button>
        )}
      </div>

      <div className="relative group/row">
        {/* Scroll buttons */}
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 w-12 z-10 bg-gradient-to-r from-background to-transparent flex items-center justify-start pl-2 opacity-0 group-hover/row:opacity-100 transition-opacity"
        >
          <div className="w-8 h-8 rounded-full bg-surface-3/90 backdrop-blur-sm flex items-center justify-center hover:bg-primary/20 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </div>
        </button>
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 w-12 z-10 bg-gradient-to-l from-background to-transparent flex items-center justify-end pr-2 opacity-0 group-hover/row:opacity-100 transition-opacity"
        >
          <div className="w-8 h-8 rounded-full bg-surface-3/90 backdrop-blur-sm flex items-center justify-center hover:bg-primary/20 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </div>
        </button>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-lg overflow-hidden">
                <Skeleton className="aspect-[3/4] w-full" />
                <div className="p-3 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
              </div>
            ))}
          </div>
        ) : (
          <div ref={scrollRef} className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

// Skeleton version of AnimeRow
export function AnimeRowSkeleton({ title }: { title: string }) {
  return (
    <section>
      <div className="flex items-center justify-between mb-4 px-1">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-8 w-16" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="rounded-lg overflow-hidden bg-card border border-border/50">
            <Skeleton className="aspect-[3/4] w-full" />
            <div className="p-3 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
          </div>
        ))}
      </div>
    </section>
  );
}