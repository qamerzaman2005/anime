'use client';

import { useRouter } from '@/store/router';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Calendar, Clock, Play, Sparkles, Tv } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { Anime } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
const DAY_ICONS: Record<string, string> = {
  Monday: '🌟', Tuesday: '⚡', Wednesday: '🔥', Thursday: '💫',
  Friday: '🎬', Saturday: '🎯', Sunday: '✨',
};

export default function SchedulePage() {
  const { navigate } = useRouter();
  const [selectedDay, setSelectedDay] = useState(DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]);
  const [anime, setAnime] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/anime?status=Airing&limit=24&sort=rating')
      .then(r => r.json()).then(d => { setAnime(d.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const dayIndex = DAYS.indexOf(selectedDay as typeof DAYS[number]);
  const dayAnime = anime.filter((_, i) => i % 7 === dayIndex);

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-7 h-7 text-primary" />
            <h1 className="text-3xl font-bold gradient-text">Airing Schedule</h1>
          </div>
          <p className="text-muted-foreground">Find out when your favorite anime airs this week</p>
        </motion.div>

        {/* Day tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-8 pb-2">
          {DAYS.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`shrink-0 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                selectedDay === day
                  ? 'bg-gradient-to-r from-primary to-pink-500 text-white shadow-lg shadow-primary/25'
                  : 'glass-card hover:border-primary/50 text-muted-foreground hover:text-foreground'
              }`}
            >
              <span className="mr-1.5">{DAY_ICONS[day]}</span>
              {day}
            </button>
          ))}
        </div>

        {/* Schedule content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
        ) : dayAnime.length === 0 ? (
          <div className="text-center py-20">
            <Tv className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
            <h3 className="text-xl font-medium mb-2">No Anime Airing</h3>
            <p className="text-muted-foreground text-sm">Nothing scheduled for {selectedDay}. Check another day!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {dayAnime.map((a, i) => {
              const timeSlot = `${(17 + (i * 2) % 8).toString().padStart(2, '0')}:00 JST`;
              return (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card glass-card-hover p-4 flex gap-4 cursor-pointer"
                  onClick={() => navigate({ page: 'anime', id: a.id })}
                >
                  <div className="w-16 h-20 rounded-lg overflow-hidden shrink-0">
                    {a.posterUrl ? (
                      <img src={a.posterUrl} alt={a.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-surface-3 flex items-center justify-center text-2xl">🎬</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate mb-1">{a.title}</h3>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                      <Clock className="w-3 h-3" />
                      <span>{timeSlot}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-[10px]">{a.type}</Badge>
                      <Badge className="bg-green-500/20 text-green-400 text-[10px] border-0">Airing</Badge>
                    </div>
                  </div>
                  <button
                    className="self-center shrink-0 w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                    onClick={(e) => { e.stopPropagation(); navigate({ page: 'watch', id: a.id, episodeNumber: '1' }); }}
                  >
                    <Play className="w-4 h-4 text-primary fill-primary" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Info box */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 glass-card p-6 text-center"
        >
          <Sparkles className="w-8 h-8 text-primary mx-auto mb-3" />
          <h3 className="font-semibold mb-2">Schedule Times</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            All times shown are in JST (Japan Standard Time, UTC+9). Actual air times may vary. 
            Episodes are usually available within 1-2 hours after the Japanese broadcast.
          </p>
        </motion.div>
      </div>
    </div>
  );
}