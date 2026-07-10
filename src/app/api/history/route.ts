import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id');
    if (!userId) return NextResponse.json([]);

    const history = await db.watchHistory.findMany({
      where: { userId },
      include: {
        episode: {
          include: { anime: true },
        },
      },
      orderBy: { watchedAt: 'desc' },
      take: 50,
    });

    return NextResponse.json(history);
  } catch (error) {
    console.error('GET /api/history error:', error);
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id');
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { episodeId, progress, completed } = await req.json();

    const history = await db.watchHistory.upsert({
      where: { userId_episodeId: { userId, episodeId } },
      update: { progress, completed: completed || false, watchedAt: new Date() },
      create: { userId, episodeId, progress, completed: completed || false },
    });

    return NextResponse.json(history);
  } catch (error) {
    console.error('POST /api/history error:', error);
    return NextResponse.json({ error: 'Failed to update history' }, { status: 500 });
  }
}