import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const servers = await db.videoServer.findMany({
      where: { episodeId: id, isActive: true },
      orderBy: { order: 'asc' },
    });
    return NextResponse.json(servers);
  } catch (error) {
    console.error('GET /api/episode/[id]/servers error:', error);
    return NextResponse.json({ error: 'Failed to fetch servers' }, { status: 500 });
  }
}