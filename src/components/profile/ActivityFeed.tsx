'use client';

import { useState, useEffect } from 'react';
import { useRouter } from '@/store/router';
import { useAuth } from '@/store/auth';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Play, Plus, MessageSquare, Clock, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ActivityItem {
  type: 'watched' | 'watchlist' | 'comment';
  title: string;
  animeTitle: string;
  animeId: string;
  animePosterUrl: string;
  episodeNumber?: number;
  commentPreview?: string;
  timestamp: string;
}

function relativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? 's' : ''} ago`;
  if (days < 365) return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? 's' : ''} ago`;
  return `${Math.floor(days / 365)} year${Math.floor(days / 365) > 1 ? 's' : ''} ago`;
}

const iconConfig = {
  watched: { icon: Play, color: 'text-violet-400', bg: 'bg-violet-500/15', ring: 'ring-violet-500/30' },
  watchlist: { icon: Plus, color: 'text-emerald-400', bg: 'bg-emerald-500/15', ring: 'ring-emerald-500/30' },
  comment: { icon: MessageSquare, color: 'text-amber-400', bg: 'bg-amber-500/15', ring: 'ring-amber-500/30' },
};

export function ActivityFeed() {
  const { navigate } = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    fetch('/api/user/activity', { headers: { 'X-User-Id': user.id } })
      .then(r => r.json())
      .then(data => {
        if (!cancelled) {
          setActivities(data.activities || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [isAuthenticated, user]);

  if (loading) {
    return (
      <div className="space-y-0">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex gap-4 pb-6">
            <div className="flex flex-col items-center">
              <Skeleton className="w-9 h-9 rounded-full" />
              {i < 4 && <Skeleton className="w-0.5 flex-1 mt-2" />}
            </div>
            <div className="flex-1 space-y-2 pt-1">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-16">
        <Eye className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
        <p className="text-muted-foreground font-medium">No activity yet</p>
        <p className="text-sm text-muted-foreground/70 mt-1">Start watching anime!</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Vertical timeline line */}
      <div className="absolute left-[18px] top-0 bottom-0 w-px bg-border/50" />

      <AnimatePresence>
        {activities.map((activity, i) => {
          const config = iconConfig[activity.type];
          const Icon = config.icon;
          const isLast = i === activities.length - 1;

          return (
            <motion.div
              key={`${activity.type}-${activity.animeId}-${activity.timestamp}-${i}`}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              className="flex gap-4 pb-6 last:pb-0 group"
            >
              {/* Timeline icon */}
              <div className="relative z-10 shrink-0">
                <div className={`w-9 h-9 rounded-full ${config.bg} ring-1 ${config.ring} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${config.color}`} />
                </div>
              </div>

              {/* Content */}
              <div
                className="flex-1 min-w-0 pt-1 cursor-pointer"
                onClick={() => navigate({ page: 'anime', id: activity.animeId })}
              >
                <p className="text-sm leading-relaxed">
                  <span className="font-medium text-foreground">{activity.title}</span>
                </p>
                {activity.commentPreview && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2 italic">
                    &ldquo;{activity.commentPreview}&rdquo;
                  </p>
                )}
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {relativeTime(activity.timestamp)}
                  </span>
                  {activity.posterUrl && (
                    <img
                      src={activity.posterUrl}
                      alt=""
                      className="w-5 h-7 object-cover rounded-sm opacity-0 group-hover:opacity-100 transition-opacity"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}