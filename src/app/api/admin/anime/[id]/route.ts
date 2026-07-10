import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const anime = await db.anime.update({ where: { id }, data: body });
    return NextResponse.json(anime);
  } catch (error) {
    console.error('PUT /api/admin/anime/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update anime' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.anime.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/admin/anime/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete anime' }, { status: 500 });
  }
}