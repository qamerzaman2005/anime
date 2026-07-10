import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { readFile } from 'fs/promises';

// POST - Import CMS data from .tr (JSON), .csv, or .json file
// .tr files are JSON format with anime/episode data for upsert (no data loss)
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const mode = formData.get('mode') as string || 'upsert'; // upsert | replace | append

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const fileExt = file.name.split('.').pop()?.toLowerCase();
    let parsedData: Record<string, unknown>;

    if (fileExt === 'json' || fileExt === 'tr') {
      // .tr and .json both use JSON format
      const text = await file.text();
      parsedData = JSON.parse(text);
    } else if (fileExt === 'csv') {
      // Parse CSV - first row is headers
      const text = await file.text();
      const lines = text.split('\n').filter(l => l.trim());
      if (lines.length < 2) {
        return NextResponse.json({ error: 'CSV file is empty or has no data rows' }, { status: 400 });
      }
      const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
      parsedData = {
        anime: lines.slice(1).map(line => {
          const values = parseCSVLine(line);
          const obj: Record<string, unknown> = {};
          headers.forEach((h, i) => { obj[h] = values[i] || ''; });
          return obj;
        }),
      };
    } else {
      return NextResponse.json({ error: `Unsupported file format: .${fileExt}. Use .tr, .json, or .csv` }, { status: 400 });
    }

    // Validate structure
    const animeList = parsedData.anime || parsedData.data || [];
    if (!Array.isArray(animeList) || animeList.length === 0) {
      return NextResponse.json({ error: 'No anime data found in file. Expected { "anime": [...] } or { "data": [...] }' }, { status: 400 });
    }

    const results = {
      anime: { created: 0, updated: 0, skipped: 0 },
      episodes: { created: 0, updated: 0, skipped: 0 },
      videoServers: { created: 0, updated: 0, skipped: 0 },
      errors: [] as string[],
    };

    // Import Anime
    const animeIdMap = new Map<string, string>();

    for (const item of animeList) {
      try {
        const rawData = item as Record<string, unknown>;
        const { id: _oldId, createdAt: _c, updatedAt: _u, views: _v, ratingCount: _rc, episodes: epData, videoServers: _vs, ...data } = rawData;

        // Type coercions
        if (data.episodesCount) data.episodesCount = Number(data.episodesCount) || 0;
        if (data.duration) data.duration = Number(data.duration) || 24;
        if (data.rating) data.rating = Number(data.rating) || 0;
        if (data.year) data.year = Number(data.year) || 2024;
        if (data.jikanId) data.jikanId = Number(data.jikanId) || null;
        if (data.featured !== undefined) data.featured = String(data.featured) === 'true';
        if (data.trending !== undefined) data.trending = String(data.trending) === 'true';

        const oldId = String(rawData.id || rawData.title || '');

        // Find existing by jikanId, title, or old ID
        let existing = null;
        if (data.jikanId) {
          existing = await db.anime.findFirst({ where: { jikanId: data.jikanId as number | null } });
        }
        if (!existing && data.title) {
          existing = await db.anime.findFirst({ where: { title: data.title as string } });
        }

        if (mode === 'replace' && existing) {
          // In replace mode, still upsert to preserve relations
          await db.anime.update({ where: { id: existing.id }, data: data as Record<string, unknown> });
          animeIdMap.set(oldId, existing.id);
          results.anime.updated++;
        } else if (existing) {
          // Upsert: update existing, preserve relations
          await db.anime.update({ where: { id: existing.id }, data: data as Record<string, unknown> });
          animeIdMap.set(oldId, existing.id);
          results.anime.updated++;
        } else {
          const created = await db.anime.create({ data: data as Record<string, unknown> });
          animeIdMap.set(oldId, created.id);
          results.anime.created++;
        }
      } catch (err: unknown) {
        const title = (item as Record<string, unknown>).title || 'Unknown';
        results.errors.push(`Anime "${title}": ${(err as Error).message}`);
        results.anime.skipped++;
      }
    }

    // Import Episodes (if embedded in anime data)
    const allEpisodes: Array<Record<string, unknown>> = [];
    for (const item of animeList) {
      const rawData = item as Record<string, unknown>;
      const epData = rawData.episodes || rawData._episodes;
      if (Array.isArray(epData)) {
        const parentOldId = String(rawData.id || rawData.title || '');
        const parentNewId = animeIdMap.get(parentOldId);
        for (const ep of epData) {
          allEpisodes.push({ ...ep, _parentAnimeId: parentNewId, _parentAnimeTitle: rawData.title });
        }
      }
    }

    // Also check for top-level episodes array
    const topLevelEpisodes = parsedData.episodes as Array<Record<string, unknown>> | undefined;
    if (Array.isArray(topLevelEpisodes)) {
      for (const ep of topLevelEpisodes) {
        const oldAnimeId = String(ep.animeId || '');
        const newAnimeId = animeIdMap.get(oldAnimeId);
        if (newAnimeId) {
          allEpisodes.push({ ...ep, _parentAnimeId: newAnimeId });
        }
      }
    }

    // Process episodes
    for (const epRaw of allEpisodes) {
      try {
        const { id: _oldId, createdAt: _c, updatedAt: _u, animeId: _aId, videoServers: vsData, _parentAnimeId, _parentAnimeTitle, ...data } = epRaw;
        data.animeId = _parentAnimeId;
        if (!data.animeId) { results.episodes.skipped++; continue; }

        if (data.duration) data.duration = Number(data.duration) || 24 * 60;
        if (data.episodeNumber) data.episodeNumber = Number(data.episodeNumber) || 1;

        const existing = await db.episode.findFirst({
          where: { animeId: data.animeId as string, episodeNumber: data.episodeNumber as number },
        });

        let episodeId = '';
        if (existing) {
          await db.episode.update({ where: { id: existing.id }, data: data as Record<string, unknown> });
          episodeId = existing.id;
          results.episodes.updated++;
        } else {
          const created = await db.episode.create({ data: data as Record<string, unknown> });
          episodeId = created.id;
          results.episodes.created++;
        }

        // Import video servers for this episode
        if (Array.isArray(vsData) && episodeId) {
          // Clear existing servers for this episode (upsert mode)
          await db.videoServer.deleteMany({ where: { episodeId } });
          for (const vs of vsData) {
            try {
              await db.videoServer.create({
                data: {
                  episodeId,
                  label: String(vs.label || 'Server 1'),
                  url: String(vs.url || ''),
                  type: String(vs.type || 'hls'),
                  quality: String(vs.quality || '1080p'),
                  language: String(vs.language || 'japanese'),
                  isPrimary: vs.isPrimary === true || vs.isPrimary === 'true',
                  order: Number(vs.order) || 0,
                  isActive: vs.isActive !== false && vs.isActive !== 'false',
                },
              });
              results.videoServers.created++;
            } catch (vsErr: unknown) {
              results.errors.push(`VideoServer: ${(vsErr as Error).message}`);
              results.videoServers.skipped++;
            }
          }
        }
      } catch (err: unknown) {
        results.errors.push(`Episode: ${(err as Error).message}`);
        results.episodes.skipped++;
      }
    }

    // Log import
    await db.backup.create({
      data: {
        filename: file.name,
        size: file.size,
        type: 'manual',
        status: results.errors.length === 0 ? 'success' : 'partial',
        storagePath: '',
      },
    });

    return NextResponse.json({
      success: true,
      message: `CMS import complete via .${fileExt} file. Mode: ${mode}`,
      file: file.name,
      fileSize: `${(file.size / 1024).toFixed(1)} KB`,
      mode,
      results,
    });
  } catch (error) {
    console.error('POST /api/admin/cms-import error:', error);
    return NextResponse.json({ error: 'Import failed: ' + (error as Error).message }, { status: 500 });
  }
}

// Helper: Parse a CSV line handling quoted fields
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}