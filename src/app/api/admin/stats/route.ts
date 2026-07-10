import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [
      totalUsers,
      totalAnime,
      totalEpisodes,
      totalViews,
      totalComments,
      recentUsers,
      topAnime,
    ] = await Promise.all([
      db.user.count(),
      db.anime.count(),
      db.episode.count(),
      db.anime.aggregate({ _sum: { views: true } }),
      db.comment.count(),
      db.user.findMany({ orderBy: { createdAt: 'desc' }, take: 5, select: { id: true, username: true, email: true, role: true, createdAt: true } }),
      db.anime.findMany({ orderBy: { views: 'desc' }, take: 10, select: { id: true, title: true, views: true, rating: true, posterUrl: true } }),
    ]);

    return NextResponse.json({
      totalUsers,
      totalAnime,
      totalEpisodes,
      totalViews: totalViews._sum.views || 0,
      totalComments,
      recentUsers,
      topAnime,
    });
  } catch (error) {
    console.error('GET /api/admin/stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}