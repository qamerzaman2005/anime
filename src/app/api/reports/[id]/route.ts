import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body as { status: string };
    const role = request.headers.get('X-User-Role');

    if (role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const validStatuses = ['reviewed', 'resolved', 'dismissed'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be reviewed, resolved, or dismissed' },
        { status: 400 }
      );
    }

    const report = await db.report.findUnique({ where: { id } });

    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    const updated = await db.report.update({
      where: { id },
      data: { status },
      include: {
        reporter: { select: { id: true, username: true, avatar: true } },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Report update error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}