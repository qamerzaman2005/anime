import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const episodes = await db.episode.findMany({
      where: { animeId: id },
      orderBy: { episodeNumber: 'asc' },
      include: {
        videoServers: {
          where: { isActive: true },
          orderBy: { order: 'asc' },
        },
      },
    });
    return NextResponse.json(episodes);
  } catch (error) {
    console.error('GET /api/anime/[id]/episodes error:', error);
    return NextResponse.json({ error: 'Failed to fetch episodes' }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const episode = await db.episode.create({
      data: { ...body, animeId: id },
    });

    if (body.servers) {
      for (const server of body.servers) {
        await db.videoServer.create({
          data: { ...server, episodeId: episode.id },
        });
      }
    }

    const created = await db.episode.findUnique({
      where: { id: episode.id },
      include: { videoServers: true },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/anime/[id]/episodes error:', error);
    return NextResponse.json({ error: 'Failed to create episode' }, { status: 500 });
  }
}