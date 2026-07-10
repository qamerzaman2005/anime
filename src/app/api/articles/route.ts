import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/articles — public: only published articles
export async function GET() {
  try {
    const articles = await db.article.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
    return NextResponse.json(articles);
  } catch (error) {
    console.error('GET /api/articles error:', error);
    return NextResponse.json({ error: 'Failed to fetch articles' }, { status: 500 });
  }
}