import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const genre = searchParams.get('genre');
    const season = searchParams.get('season');
    const year = searchParams.get('year');
    const type = searchParams.get('type');
    const status = searchParams.get('status');
    const sort = searchParams.get('sort') || 'views';
    const search = searchParams.get('search');
    const featured = searchParams.get('featured');
    const trending = searchParams.get('trending');

    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (genre) where.genres = { contains: genre };
    if (season) where.season = season;
    if (year) where.year = parseInt(year);
    if (type) where.type = type;
    if (status) where.status = status;
    if (featured === 'true') where.featured = true;
    if (trending === 'true') where.trending = true;
    if (search) where.title = { contains: search };

    const orderBy: Record<string, string> = {};
    if (sort === 'views') orderBy.views = 'desc';
    else if (sort === 'rating') orderBy.rating = 'desc';
    else if (sort === 'updatedAt') orderBy.updatedAt = 'desc';
    else if (sort === 'title') orderBy.title = 'asc';
    else if (sort === 'year') orderBy.year = 'desc';

    const [anime, total] = await Promise.all([
      db.anime.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      db.anime.count({ where }),
    ]);

    return NextResponse.json({
      data: anime,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('GET /api/anime error:', error);
    return NextResponse.json({ error: 'Failed to fetch anime' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const anime = await db.anime.create({ data: body });
    return NextResponse.json(anime, { status: 201 });
  } catch (error) {
    console.error('POST /api/anime error:', error);
    return NextResponse.json({ error: 'Failed to create anime' }, { status: 500 });
  }
}