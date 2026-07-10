import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!q) return NextResponse.json({ data: [] });

    const anime = await db.anime.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { titleJapanese: { contains: q } },
          { titleRomaji: { contains: q } },
        ],
      },
      take: limit,
      orderBy: { views: 'desc' },
    });

    return NextResponse.json({ data: anime });
  } catch (error) {
    console.error('GET /api/search error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}