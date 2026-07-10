'use client';

import { motion } from 'framer-motion';
import {
  Building2,
  BookOpen,
  Clock,
  Calendar,
  Signal,
  Tv,
  Film,
  Star,
} from 'lucide-react';
import type { Anime } from '@/types';

interface AnimeStaffSectionProps {
  anime: Anime;
}

interface InfoCard {
  label: string;
  value: string;
  icon: React.ReactNode;
  iconGradient: string;
  valueClassName?: string;
}

const STATUS_COLORS: Record<string, string> = {
  Airing: 'bg-green-500/20 text-green-400 border-green-500/30',
  Completed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  Upcoming: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
};

export default function AnimeStaffSection({ anime }: AnimeStaffSectionProps) {
  const infoCards: InfoCard[] = [
    {
      label: 'Studio',
      value: anime.studio || 'Unknown',
      icon: <Building2 className="w-4 h-4" />,
      iconGradient: 'from-rose-500/30 to-pink-500/30',
    },
    {
      label: 'Source',
      value: 'Manga',
      icon: <BookOpen className="w-4 h-4" />,
      iconGradient: 'from-amber-500/30 to-orange-500/30',
    },
    {
      label: 'Duration',
      value: `${anime.duration || 24} min per episode`,
      icon: <Clock className="w-4 h-4" />,
      iconGradient: 'from-cyan-500/30 to-teal-500/30',
    },
    {
      label: 'Season',
      value: `${anime.season || 'Unknown'} ${anime.year || ''}`.trim(),
      icon: <Calendar className="w-4 h-4" />,
      iconGradient: 'from-emerald-500/30 to-green-500/30',
    },
    {
      label: 'Status',
      value: anime.status || 'Unknown',
      icon: <Signal className="w-4 h-4" />,
      iconGradient:
        anime.status === 'Airing'
          ? 'from-green-500/30 to-emerald-500/30'
          : anime.status === 'Completed'
            ? 'from-emerald-500/30 to-teal-500/30'
            : anime.status === 'Upcoming'
              ? 'from-amber-500/30 to-yellow-500/30'
              : 'from-slate-500/30 to-gray-500/30',
      valueClassName: STATUS_COLORS[anime.status || ''] ? 'px-2 py-0.5 rounded-md text-xs border inline-block ' + STATUS_COLORS[anime.status || ''] : undefined,
    },
    {
      label: 'Type',
      value: anime.type || 'TV',
      icon: <Tv className="w-4 h-4" />,
      iconGradient: 'from-violet-500/30 to-purple-500/30',
    },
    {
      label: 'Episodes',
      value: `${anime.episodesCount || '?'} episodes`,
      icon: <Film className="w-4 h-4" />,
      iconGradient: 'from-fuchsia-500/30 to-pink-500/30',
    },
    {
      label: 'Rating',
      value: `${(anime.rating || 0).toFixed(1)}/10`,
      icon: <Star className="w-4 h-4" />,
      iconGradient: 'from-yellow-500/30 to-amber-500/30',
      valueClassName: 'text-yellow-400 font-semibold',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
      {infoCards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, duration: 0.3, ease: 'easeOut' }}
          className="hover-lift bg-surface-2/60 backdrop-blur-sm border border-border/40 rounded-xl p-3.5 flex items-start gap-3"
        >
          {/* Icon container */}
          <div
            className={`shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br ${card.iconGradient} flex items-center justify-center text-muted-foreground`}
          >
            {card.icon}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground mb-0.5">{card.label}</p>
            <p className={`text-sm font-medium truncate ${card.valueClassName || 'text-foreground'}`}>
              {card.value}
            </p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}