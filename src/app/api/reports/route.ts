import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { targetId, targetType, reason } = body;
    const userId = request.headers.get('X-User-Id');

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!targetId || !targetType || !reason) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if user already reported this target
    const existing = await db.report.findFirst({
      where: { reporterId: userId, targetId, targetType, status: 'pending' },
    });

    if (existing) {
      return NextResponse.json({ error: 'You have already reported this' }, { status: 409 });
    }

    const report = await db.report.create({
      data: {
        reporterId: userId,
        targetId,
        targetType,
        reason,
        status: 'pending',
      },
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error('Report creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const role = request.headers.get('X-User-Role');

    // Only admin can list all reports
    if (role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const reports = await db.report.findMany({
      include: {
        reporter: { select: { id: true, username: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error('Report fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}