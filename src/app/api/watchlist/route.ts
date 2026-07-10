import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id');
    if (!userId) return NextResponse.json([]);

    const watchlist = await db.watchlist.findMany({
      where: { userId, status: { in: ['watching', 'completed', 'plan_to_watch', 'dropped', 'on_hold', 'favorites'] } },
      include: { anime: true },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json(watchlist);
  } catch (error) {
    console.error('GET /api/watchlist error:', error);
    return NextResponse.json({ error: 'Failed to fetch watchlist' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id');
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { animeId, status, rating } = await req.json();
    const existing = await db.watchlist.findFirst({
      where: { userId, animeId, status },
    });

    if (existing) {
      const updated = await db.watchlist.update({
        where: { id: existing.id },
        data: { rating },
      });
      return NextResponse.json(updated);
    }

    const entry = await db.watchlist.create({
      data: { userId, animeId, status, rating },
    });
    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('POST /api/watchlist error:', error);
    return NextResponse.json({ error: 'Failed to update watchlist' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id');
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { animeId, status } = await req.json();
    await db.watchlist.deleteMany({ where: { userId, animeId, status } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/watchlist error:', error);
    return NextResponse.json({ error: 'Failed to remove from watchlist' }, { status: 500 });
  }
}