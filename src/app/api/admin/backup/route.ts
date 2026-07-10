import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { readFile, writeFile, unlink, mkdir, stat } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

// GET - Export full database as JSON backup
export async function GET() {
  try {
    const [
      anime,
      episodes,
      videoServers,
      users,
      watchHistory,
      watchlist,
      comments,
      reports,
      siteSettings,
      notifications,
      backupLogs,
      jikanLogs,
    ] = await Promise.all([
      db.anime.findMany({ orderBy: { createdAt: 'asc' } }),
      db.episode.findMany({ orderBy: { createdAt: 'asc' } }),
      db.videoServer.findMany({ orderBy: { createdAt: 'asc' } }),
      db.user.findMany({ orderBy: { createdAt: 'asc' }, omit: { passwordHash: true } }),
      db.watchHistory.findMany({ orderBy: { watchedAt: 'asc' } }),
      db.watchlist.findMany({ orderBy: { createdAt: 'asc' } }),
      db.comment.findMany({ orderBy: { createdAt: 'asc' } }),
      db.report.findMany({ orderBy: { createdAt: 'asc' } }),
      db.siteSettings.findMany(),
      db.notification.findMany({ orderBy: { createdAt: 'asc' } }),
      db.backup.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
      db.jikanImportLog.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
    ]);

    const backupData = {
      _meta: {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        source: 'AniVerse',
        counts: {
          anime: anime.length,
          episodes: episodes.length,
          videoServers: videoServers.length,
          users: users.length,
          watchHistory: watchHistory.length,
          watchlist: watchlist.length,
          comments: comments.length,
          reports: reports.length,
        },
      },
      anime,
      episodes,
      videoServers,
      users,
      watchHistory,
      watchlist,
      comments,
      reports,
      siteSettings,
      notifications,
    };

    // Also save to local file
    const backupDir = path.join(process.cwd(), 'db', 'backups');
    if (!existsSync(backupDir)) await mkdir(backupDir, { recursive: true });
    const filename = `aniverse-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    const filepath = path.join(backupDir, filename);
    await writeFile(filepath, JSON.stringify(backupData, null, 2), 'utf-8');

    const { size: fileSize } = await stat(filepath);

    // Log backup in DB
    await db.backup.create({
      data: {
        filename,
        size: fileSize,
        type: 'manual',
        status: 'success',
        storagePath: filepath,
      },
    });

    return new NextResponse(JSON.stringify(backupData, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('GET /api/admin/backup error:', error);
    return NextResponse.json({ error: 'Backup failed' }, { status: 500 });
  }
}

// POST - Import database from JSON backup
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body._meta || !body.anime) {
      return NextResponse.json({ error: 'Invalid backup file format. Must contain _meta and anime fields.' }, { status: 400 });
    }

    const results = {
      anime: { created: 0, updated: 0, skipped: 0 },
      episodes: { created: 0, updated: 0, skipped: 0 },
      videoServers: { created: 0, updated: 0, skipped: 0 },
      errors: [] as string[],
    };

    // Import Anime (upsert by jikanId if available, otherwise by title)
    for (const animeData of (body.anime || [])) {
      try {
        const { id: _oldId, createdAt: _c1, updatedAt: _u1, views: _v, ratingCount: _rc, ...data } = animeData;
        const jikanId = (animeData as Record<string, unknown>).jikanId as number | null;

        let existing: { id: string } | null = null;
        if (jikanId) {
          existing = await db.anime.findFirst({ where: { jikanId } });
        }
        if (!existing && data.title) {
          existing = await db.anime.findFirst({ where: { title: data.title } });
        }

        if (existing) {
          await db.anime.update({ where: { id: existing.id }, data });
          results.anime.updated++;
        } else {
          await db.anime.create({ data });
          results.anime.created++;
        }
      } catch (err: unknown) {
        results.errors.push(`Anime "${animeData.title}": ${(err as Error).message}`);
        results.anime.skipped++;
      }
    }

    // Re-fetch all anime to get new IDs for episode linking
    const allAnime = await db.anime.findMany({ select: { id: true, title: true, jikanId: true } });
    const animeIdMap = new Map<string, string>(); // oldId -> newId

    // Build mapping using title+jikanId matching
    for (const ep of (body.episodes || [])) {
      const oldAnimeId = ep.animeId;
      if (!animeIdMap.has(oldAnimeId)) {
        // Try to find matching anime
        const oldAnime = (body.anime || []).find((a: { id: string }) => a.id === oldAnimeId);
        if (oldAnime) {
          const match = allAnime.find(a => a.title === oldAnime.title);
          animeIdMap.set(oldAnimeId, match?.id || '');
        }
      }
    }

    // Import Episodes
    for (const epData of (body.episodes || [])) {
      try {
        const { id: _oldId, createdAt: _c1, updatedAt: _u1, animeId: _oldAnimeId, videoServers: _vs, ...data } = epData;
        const newAnimeId = animeIdMap.get(epData.animeId);
        if (!newAnimeId) { results.episodes.skipped++; continue; }

        data.animeId = newAnimeId;

        const existing = await db.episode.findFirst({
          where: { animeId: newAnimeId, episodeNumber: data.episodeNumber },
        });

        if (existing) {
          await db.episode.update({ where: { id: existing.id }, data });
          results.episodes.updated++;
        } else {
          await db.episode.create({ data: data as Record<string, unknown> });
          results.episodes.created++;
        }
      } catch (err: unknown) {
        results.errors.push(`Episode: ${(err as Error).message}`);
        results.episodes.skipped++;
      }
    }

    // Log backup import
    const backupDir = path.join(process.cwd(), 'db', 'backups');
    if (!existsSync(backupDir)) await mkdir(backupDir, { recursive: true });
    const filename = `import-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;

    await db.backup.create({
      data: {
        filename,
        size: JSON.stringify(body).length,
        type: 'manual',
        status: 'success',
        storagePath: path.join(backupDir, filename),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Backup imported successfully. Existing data was updated, new data was added.',
      results,
    });
  } catch (error) {
    console.error('POST /api/admin/backup error:', error);
    return NextResponse.json({ error: 'Import failed: ' + (error as Error).message }, { status: 500 });
  }
}