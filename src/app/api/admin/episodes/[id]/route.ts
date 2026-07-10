import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// PUT - Update an episode and its video servers
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { videoServers, ...episodeData } = body;

    const episode = await db.episode.update({
      where: { id },
      data: {
        episodeNumber: episodeData.episodeNumber,
        title: episodeData.title || '',
        thumbnailUrl: episodeData.thumbnailUrl || '',
        duration: episodeData.duration || 24 * 60,
        airedDate: episodeData.airedDate || '',
      },
    });

    // Update video servers if provided
    if (videoServers && Array.isArray(videoServers)) {
      await db.videoServer.deleteMany({ where: { episodeId: id } });
      for (const server of videoServers) {
        await db.videoServer.create({
          data: {
            episodeId: id,
            label: server.label || 'Server 1',
            url: server.url || '',
            type: server.type || 'hls',
            quality: server.quality || '1080p',
            language: server.language || 'japanese',
            isPrimary: server.isPrimary || false,
            order: server.order || 0,
            isActive: server.isActive !== false,
          },
        });
      }
    }

    const updated = await db.episode.findUnique({
      where: { id },
      include: { videoServers: { orderBy: { order: 'asc' } } },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT /api/admin/episodes/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update episode' }, { status: 500 });
  }
}

// DELETE - Delete an episode and its video servers
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.videoServer.deleteMany({ where: { episodeId: id } });
    await db.episode.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/admin/episodes/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete episode' }, { status: 500 });
  }
}