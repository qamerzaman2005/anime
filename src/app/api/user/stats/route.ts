import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Run all queries in parallel for performance
    const [
      historyAgg,
      watchlistAgg,
      completedCount,
      avgRatingResult,
      commentsCount,
      dateRange,
    ] = await Promise.all([
      // WatchHistory: count distinct episodes, sum duration for hours, count distinct anime
      db.watchHistory.aggregate({
        where: { userId },
        _count: { id: true },
      }),
      db.watchHistory.findMany({
        where: { userId },
        select: {
          episodeId: true,
          progress: true,
          completed: true,
          episode: {
            select: { animeId: true, duration: true },
          },
        },
      }),
      // Watchlist: count where status='completed'
      db.watchlist.count({
        where: { userId, status: 'completed' },
      }),
      // Watchlist: average rating
      db.watchlist.aggregate({
        where: { userId, rating: { not: null } },
        _avg: { rating: true },
      }),
      // Comments: count total
      db.comment.count({
        where: { userId },
      }),
      // WatchHistory: date range for daysActive
      db.watchHistory.aggregate({
        where: { userId },
        _min: { watchedAt: true },
        _max: { watchedAt: true },
      }),
    ]);

    // Process history data
    const distinctEpisodeIds = new Set(watchlistAgg.map(h => h.episodeId));
    const distinctAnimeIds = new Set(
      watchlistAgg
        .filter(h => h.episode?.animeId)
        .map(h => h.episode!.animeId)
    );

    // Calculate total hours from episode durations (completed episodes) + progress of in-progress
    let totalSeconds = 0;
    for (const h of watchlistAgg) {
      if (h.completed && h.episode?.duration) {
        totalSeconds += h.episode.duration;
      } else {
        totalSeconds += h.progress || 0;
      }
    }
    const totalHours = Math.round((totalSeconds / 3600) * 10) / 10;

    // Days active: difference between first and last watch date
    let daysActive = 0;
    if (dateRange._min.watchedAt && dateRange._max.watchedAt) {
      const diffMs = new Date(dateRange._max.watchedAt).getTime() - new Date(dateRange._min.watchedAt).getTime();
      daysActive = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    }

    // Watchlist total count
    const watchlistTotal = await db.watchlist.count({
      where: { userId, status: { in: ['watching', 'completed', 'plan_to_watch', 'dropped', 'on_hold', 'favorites'] } },
    });

    return NextResponse.json({
      totalWatched: distinctEpisodeIds.size,
      totalHours,
      totalAnime: distinctAnimeIds.size,
      completedAnime: completedCount,
      watchlistCount: watchlistTotal,
      commentsCount,
      averageRating: avgRatingResult._avg.rating
        ? Math.round(avgRatingResult._avg.rating * 10) / 10
        : 0,
      daysActive,
    });
  } catch (error) {
    console.error('GET /api/user/stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch user stats' }, { status: 500 });
  }
}