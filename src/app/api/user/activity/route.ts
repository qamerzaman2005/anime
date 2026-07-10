import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('X-User-Id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [watchHistory, watchlist, comments] = await Promise.all([
      // Watched episodes (last 20)
      db.watchHistory.findMany({
        where: { userId },
        include: {
          episode: {
            include: {
              anime: {
                select: { id: true, title: true, posterUrl: true },
              },
            },
          },
        },
        orderBy: { watchedAt: 'desc' },
        take: 20,
      }),

      // Watchlist additions (last 10)
      db.watchlist.findMany({
        where: { userId },
        include: {
          anime: {
            select: { id: true, title: true, posterUrl: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),

      // Comments (last 10)
      db.comment.findMany({
        where: { userId },
        include: {
          anime: {
            select: { id: true, title: true, posterUrl: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    const activities: Array<{
      type: 'watched' | 'watchlist' | 'comment';
      title: string;
      animeTitle: string;
      animeId: string;
      animePosterUrl: string;
      episodeNumber?: number;
      commentPreview?: string;
      timestamp: string;
      _sortDate: Date;
    }> = [];

    // Process watch history
    for (const entry of watchHistory) {
      const anime = entry.episode?.anime;
      if (!anime) continue;
      activities.push({
        type: 'watched',
        title: `Watched Episode ${entry.episode.episodeNumber} of ${anime.title}`,
        animeTitle: anime.title,
        animeId: anime.id,
        animePosterUrl: anime.posterUrl,
        episodeNumber: entry.episode.episodeNumber,
        timestamp: entry.watchedAt.toISOString(),
        _sortDate: entry.watchedAt,
      });
    }

    // Process watchlist
    for (const entry of watchlist) {
      if (!entry.anime) continue;
      const statusLabel = entry.status
        .replace(/_/g, ' ')
        .replace(/\b\w/g, c => c.toUpperCase());
      activities.push({
        type: 'watchlist',
        title: `Added ${entry.anime.title} to ${statusLabel}`,
        animeTitle: entry.anime.title,
        animeId: entry.anime.id,
        animePosterUrl: entry.anime.posterUrl,
        timestamp: entry.createdAt.toISOString(),
        _sortDate: entry.createdAt,
      });
    }

    // Process comments
    for (const entry of comments) {
      if (!entry.anime) continue;
      activities.push({
        type: 'comment',
        title: `Commented on ${entry.anime.title}`,
        animeTitle: entry.anime.title,
        animeId: entry.anime.id,
        animePosterUrl: entry.anime.posterUrl,
        commentPreview: entry.content.length > 100 ? entry.content.slice(0, 100) + '...' : entry.content,
        timestamp: entry.createdAt.toISOString(),
        _sortDate: entry.createdAt,
      });
    }

    // Sort by date descending, limit to 30
    activities.sort((a, b) => b._sortDate.getTime() - a._sortDate.getTime());
    const limited = activities.slice(0, 30);

    // Remove internal _sortDate from response
    const result = limited.map(({ _sortDate: _, ...rest }) => rest);

    return NextResponse.json({ activities: result });
  } catch (error) {
    console.error('GET /api/user/activity error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}