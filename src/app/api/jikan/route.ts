import { NextRequest, NextResponse } from 'next/server';

function mapJikanAnime(a: Record<string, unknown>) {
  return {
    jikanId: a.mal_id,
    title: a.title,
    titleJapanese: a.title_japanese || '',
    titleRomaji: a.title_english || '',
    synopsis: (a.synopsis || '').substring(0, 1000),
    posterUrl: a.images?.jpg?.large_image_url || a.images?.jpg?.image_url || '',
    bannerUrl: a.images?.jpg?.image_url || '',
    type: a.type || 'TV',
    status: a.status?.replace('Currently Airing', 'Airing')?.replace('Finished Airing', 'Completed') || 'Upcoming',
    episodesCount: a.episodes || 0,
    duration: a.duration ? parseInt(String(a.duration)) || 24 : 24,
    rating: a.score ? Number(a.score) * 2 : 0,
    ratingCount: a.scored_by || 0,
    studio: a.studios?.[0]?.name || '',
    season: a.season || '',
    year: a.year || 2024,
    genres: (a.genres || []).map((g: { name: string }) => g.name).join(','),
    trailerUrl: a.trailer?.url || '',
  };
}

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get('q');
    const id = req.nextUrl.searchParams.get('id');

    // Fetch by MAL ID
    if (id) {
      const numericId = parseInt(id);
      if (isNaN(numericId) || numericId < 1) {
        return NextResponse.json({ error: 'Invalid MAL ID. Must be a positive number.', data: null }, { status: 400 });
      }

      const res = await fetch(`https://api.jikan.moe/v4/anime/${numericId}`, {
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(15000),
      });

      if (!res.ok) {
        if (res.status === 404) {
          return NextResponse.json({ error: `Anime with MAL ID ${numericId} not found.`, data: null }, { status: 404 });
        }
        if (res.status === 429) {
          return NextResponse.json({ error: 'Jikan API rate limited. Please wait a few seconds and try again.', data: null }, { status: 429 });
        }
        return NextResponse.json({ error: 'Jikan API unavailable', data: null }, { status: 503 });
      }

      const json = await res.json();
      const data = mapJikanAnime(json.data);
      return NextResponse.json({ data });
    }

    // Search by query
    if (!q) return NextResponse.json({ data: [] });

    const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(q)}&limit=10`, {
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      if (res.status === 429) {
        return NextResponse.json({ error: 'Jikan API rate limited. Please wait a few seconds.', data: [] }, { status: 429 });
      }
      return NextResponse.json({ error: 'Jikan API unavailable', data: [] }, { status: 503 });
    }

    const json = await res.json();
    const data = (json.data || []).map(mapJikanAnime);

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Jikan API error:', error);
    const msg = error instanceof Error && error.name === 'TimeoutError'
      ? 'Request to Jikan API timed out. The server may be slow or unreachable from this network.'
      : 'Failed to reach Jikan API. Check your connection and try again.';
    return NextResponse.json({ error: msg, data: null }, { status: 500 });
  }
}