import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const anime = await db.anime.findUnique({
      where: { id },
      include: {
        episodes: {
          orderBy: { episodeNumber: 'asc' },
          include: {
            videoServers: {
              where: { isActive: true },
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    if (!anime) {
      return NextResponse.json({ error: 'Anime not found' }, { status: 404 });
    }

    await db.anime.update({ where: { id }, data: { views: { increment: 1 } } });
    anime.views += 1;

    return NextResponse.json(anime);
  } catch (error) {
    console.error('GET /api/anime/[id] error:', error);
    return NextResponse.json({ error: 'Failed to fetch anime' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const anime = await db.anime.update({ where: { id }, data: body });
    return NextResponse.json(anime);
  } catch (error) {
    console.error('PUT /api/anime/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update anime' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.anime.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/anime/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete anime' }, { status: 500 });
  }
}