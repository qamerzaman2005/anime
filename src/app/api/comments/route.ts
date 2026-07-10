import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const animeId = req.nextUrl.searchParams.get('animeId');
    const episodeId = req.nextUrl.searchParams.get('episodeId');

    const where: Record<string, unknown> = { parentId: null };
    if (animeId) where.animeId = animeId;
    if (episodeId) where.episodeId = episodeId;

    const comments = await db.comment.findMany({
      where,
      include: {
        user: { select: { id: true, username: true, avatar: true } },
        replies: {
          include: { user: { select: { id: true, username: true, avatar: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json(comments);
  } catch (error) {
    console.error('GET /api/comments error:', error);
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id');
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { animeId, episodeId, parentId, content } = await req.json();
    const comment = await db.comment.create({
      data: { userId, animeId, episodeId, parentId, content },
      include: { user: { select: { id: true, username: true, avatar: true } } },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error('POST /api/comments error:', error);
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { commentId } = await req.json();
    await db.comment.delete({ where: { id: commentId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/comments error:', error);
    return NextResponse.json({ error: 'Failed to delete comment' }, { status: 500 });
  }
}