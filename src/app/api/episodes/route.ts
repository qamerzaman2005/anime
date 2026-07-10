import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const limit = Math.min(Number(url.searchParams.get('limit')) || 12, 100);
    const page = Math.max(Number(url.searchParams.get('page')) || 1, 1);
    const offset = (page - 1) * limit;
    const search = url.searchParams.get('search')?.trim() || '';

    const where: Prisma.EpisodeWhereInput = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { anime: { title: { contains: search } } },
      ];
    }
    const status = url.searchParams.get('status')?.trim() || '';
    if (status) {
      where.anime = { ...where.anime, status };
    }

    const [episodes, total] = await Promise.all([
      db.episode.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
        include: {
          anime: {
            select: {
              id: true,
              title: true,
              posterUrl: true,
              type: true,
              status: true,
              rating: true,
            },
          },
        },
      }),
      db.episode.count({ where }),
    ]);

    return NextResponse.json({
      data: episodes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('GET /api/episodes error:', error);
    return NextResponse.json({ error: 'Failed to fetch episodes' }, { status: 500 });
  }
}