import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/admin/articles — list all articles
export async function GET() {
  try {
    const articles = await db.article.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });
    return NextResponse.json(articles);
  } catch (error) {
    console.error('GET /api/admin/articles error:', error);
    return NextResponse.json({ error: 'Failed to fetch articles' }, { status: 500 });
  }
}

// POST /api/admin/articles — create article
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, excerpt, content, category, author, color, imageUrl, readTime, published, order } = body;
    if (!title?.trim()) return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    const article = await db.article.create({
      data: {
        title: title.trim(),
        excerpt: excerpt?.trim() || '',
        content: content?.trim() || '',
        category: category?.trim() || 'News',
        author: author?.trim() || 'AniVerse Team',
        color: color?.trim() || 'from-purple-500 to-violet-600',
        imageUrl: imageUrl?.trim() || '',
        readTime: readTime?.trim() || '5 min read',
        published: published !== false,
        order: typeof order === 'number' ? order : 0,
      },
    });
    return NextResponse.json(article, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/articles error:', error);
    return NextResponse.json({ error: 'Failed to create article' }, { status: 500 });
  }
}

// PUT /api/admin/articles — update article
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...data } = body;
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    const article = await db.article.update({
      where: { id },
      data,
    });
    return NextResponse.json(article);
  } catch (error) {
    console.error('PUT /api/admin/articles error:', error);
    return NextResponse.json({ error: 'Failed to update article' }, { status: 500 });
  }
}

// DELETE /api/admin/articles — delete article
export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    await db.article.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/admin/articles error:', error);
    return NextResponse.json({ error: 'Failed to delete article' }, { status: 500 });
  }
}