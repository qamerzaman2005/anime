'use client';

import { useState, useEffect } from 'react';
import { useRouter } from '@/store/router';
import { AnimeRow } from './AnimeRow';
import { AnimeCard } from './AnimeCard';
import type { Anime } from '@/types';
import { Flame, Star, Clock, Sparkles, Zap } from 'lucide-react';

function useAnimeFetch(params: string) {
  const [anime, setAnime] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    fetch(`/api/anime?${params}`)
      .then(r => r.json()).then(d => { setAnime(d.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, [params]);
  return { anime, loading };
}

export function TrendingSection() {
  const { navigate } = useRouter();
  const { anime, loading } = useAnimeFetch('trending=true&limit=12&sort=views');
  return (
    <AnimeRow title="Trending Now" icon={<Flame className="w-5 h-5 text-orange-400" />} isLoading={loading} onSeeAll={() => navigate({ page: 'browse', sort: 'views' })}>
      {anime.map((a, i) => <div key={a.id} className="w-[160px] sm:w-[180px] shrink-0"><AnimeCard anime={a} index={i} /></div>)}
    </AnimeRow>
  );
}

export function RecentlyAdded() {
  const { navigate } = useRouter();
  const { anime, loading } = useAnimeFetch('limit=12&sort=updatedAt');
  return (
    <AnimeRow title="Recently Added" icon={<Clock className="w-5 h-5 text-cyan-400" />} isLoading={loading} onSeeAll={() => navigate({ page: 'browse', sort: 'updatedAt' })}>
      {anime.map((a, i) => <div key={a.id} className="w-[160px] sm:w-[180px] shrink-0"><AnimeCard anime={a} index={i} /></div>)}
    </AnimeRow>
  );
}

export function TopRatedSection() {
  const { navigate } = useRouter();
  const { anime, loading } = useAnimeFetch('limit=12&sort=rating');
  return (
    <AnimeRow title="Top Rated" icon={<Star className="w-5 h-5 text-yellow-400" />} isLoading={loading} onSeeAll={() => navigate({ page: 'browse', sort: 'rating' })}>
      {anime.map((a, i) => <div key={a.id} className="w-[160px] sm:w-[180px] shrink-0"><AnimeCard anime={a} index={i} /></div>)}
    </AnimeRow>
  );
}

export function SeasonalSection() {
  const { navigate } = useRouter();
  const { anime, loading } = useAnimeFetch('season=Fall&year=2023&limit=12&sort=rating');
  return (
    <AnimeRow title="Fall 2023 Season" icon={<Sparkles className="w-5 h-5 text-pink-400" />} isLoading={loading} onSeeAll={() => navigate({ page: 'browse', season: 'Fall', year: '2023' })}>
      {anime.map((a, i) => <div key={a.id} className="w-[160px] sm:w-[180px] shrink-0"><AnimeCard anime={a} index={i} /></div>)}
    </AnimeRow>
  );
}

export function PopularSection() {
  const { navigate } = useRouter();
  const { anime, loading } = useAnimeFetch('limit=12&sort=views');
  return (
    <AnimeRow title="Most Popular" icon={<Zap className="w-5 h-5 text-blue-400" />} isLoading={loading} onSeeAll={() => navigate({ page: 'browse', sort: 'views' })}>
      {anime.map((a, i) => <div key={a.id} className="w-[160px] sm:w-[180px] shrink-0"><AnimeCard anime={a} index={i} /></div>)}
    </AnimeRow>
  );
}