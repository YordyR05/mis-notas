import type { MediaType } from '../types/media';

export interface EnrichedMetadata {
  title: string;
  spanishTitle?: string;
  type: MediaType;
  posterUrl?: string;
  accentColor?: string;
  genres?: string[];
  totalSeasons?: number;
  totalEpisodes?: number;
  nextReleaseDate?: string;
  nextReleaseLabel?: string;
  airingStatus?: string;
  source: 'anilist' | 'tvmaze' | 'tmdb';
  externalId?: string;
}

const ANILIST_QUERY = `
query ($search: String) {
  Page(page: 1, perPage: 5) {
    media(search: $search, type: ANIME, sort: [SEARCH_MATCH, POPULARITY_DESC]) {
      id
      title {
        english
        romaji
      }
      coverImage {
        large
        color
      }
      episodes
      status
      genres
      nextAiringEpisode {
        airingAt
        episode
      }
      startDate {
        year
        month
        day
      }
    }
  }
}
`;

export async function searchAniList(query: string): Promise<EnrichedMetadata[]> {
  try {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        query: ANILIST_QUERY,
        variables: { search: query },
      }),
    });
    if (!res.ok) return [];
    const json = await res.json();
    const list = json?.data?.Page?.media ?? [];
    return list.map((m: any): EnrichedMetadata => {
      let nextReleaseDate: string | undefined;
      let nextReleaseLabel: string | undefined;

      if (m.nextAiringEpisode?.airingAt) {
        const d = new Date(m.nextAiringEpisode.airingAt * 1000);
        nextReleaseDate = d.toISOString().slice(0, 10);
        nextReleaseLabel = `Episodio ${m.nextAiringEpisode.episode}`;
      } else if (m.status === 'NOT_YET_RELEASED' && m.startDate?.year && m.startDate?.month) {
        const mm = String(m.startDate.month).padStart(2, '0');
        const dd = String(m.startDate.day || 1).padStart(2, '0');
        nextReleaseDate = `${m.startDate.year}-${mm}-${dd}`;
        nextReleaseLabel = 'Estreno de nueva temporada';
      }

      return {
        title: m.title?.english || m.title?.romaji || query,
        type: 'anime',
        posterUrl: m.coverImage?.large,
        accentColor: m.coverImage?.color || '#8b5cf6',
        genres: (m.genres || []).slice(0, 3),
        totalEpisodes: m.episodes || undefined,
        nextReleaseDate,
        nextReleaseLabel,
        airingStatus: m.status,
        source: 'anilist',
        externalId: String(m.id),
      };
    });
  } catch {
    return [];
  }
}

export async function searchTVMaze(query: string): Promise<EnrichedMetadata[]> {
  try {
    const res = await fetch(
      `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];

    const top = data.slice(0, 5);
    const enriched = await Promise.all(
      top.map(async (entry: any): Promise<EnrichedMetadata> => {
        const show = entry.show;
        let nextReleaseDate: string | undefined;
        let nextReleaseLabel: string | undefined;
        let totalSeasons: number | undefined;

        if (show?._links?.nextepisode?.href) {
          try {
            const epRes = await fetch(show._links.nextepisode.href.replace('http://', 'https://'));
            if (epRes.ok) {
              const ep = await epRes.json();
              if (ep.airdate) {
                nextReleaseDate = ep.airdate;
                nextReleaseLabel = `T${ep.season} · Episodio ${ep.number}${ep.name ? ` (${ep.name})` : ''}`;
              }
            }
          } catch {
            // ignore optional nextepisode lookup errors
          }
        }

        const isAnime =
          show?.type === 'Animation' &&
          (show?.language === 'Japanese' ||
            (Array.isArray(show?.genres) && show.genres.includes('Anime')));

        return {
          title: show?.name || query,
          type: isAnime ? 'anime' : 'series',
          posterUrl: show?.image?.medium || show?.image?.original,
          accentColor: isAnime ? '#8b5cf6' : '#ec4899',
          genres: (show?.genres || []).slice(0, 3),
          totalSeasons,
          nextReleaseDate,
          nextReleaseLabel,
          airingStatus: show?.status,
          source: 'tvmaze',
          externalId: String(show?.id || ''),
        };
      })
    );

    return enriched;
  } catch {
    return [];
  }
}

export async function searchTMDB(query: string, apiKey: string): Promise<EnrichedMetadata[]> {
  if (!apiKey.trim()) return [];
  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(
        apiKey.trim()
      )}&language=es-ES&query=${encodeURIComponent(query)}`
    );
    if (!res.ok) return [];
    const json = await res.json();
    const results = (json?.results || [])
      .filter((r: any) => r.media_type === 'tv' || r.media_type === 'movie')
      .slice(0, 5);

    return results.map((r: any): EnrichedMetadata => {
      const isAnime =
        r.original_language === 'ja' && Array.isArray(r.genre_ids) && r.genre_ids.includes(16);
      const type: MediaType = isAnime
        ? 'anime'
        : r.media_type === 'movie'
          ? 'movie'
          : 'series';
      return {
        title: r.original_name || r.name || r.title || query,
        spanishTitle: r.name || r.title,
        type,
        posterUrl: r.poster_path
          ? `https://image.tmdb.org/t/p/w342${r.poster_path}`
          : undefined,
        accentColor: type === 'anime' ? '#8b5cf6' : '#06b6d4',
        source: 'tmdb',
        externalId: String(r.id),
      };
    });
  } catch {
    return [];
  }
}

export async function enrichMediaTitle(
  title: string,
  preferredType?: MediaType,
  tmdbApiKey?: string
): Promise<EnrichedMetadata | null> {
  if (!title.trim()) return null;

  if (preferredType === 'anime') {
    const ani = await searchAniList(title);
    if (ani.length > 0) return ani[0];
    if (tmdbApiKey) {
      const tmdb = await searchTMDB(title, tmdbApiKey);
      if (tmdb.length > 0) return tmdb[0];
    }
    const tv = await searchTVMaze(title);
    return tv[0] || null;
  }

  if (tmdbApiKey) {
    const tmdb = await searchTMDB(title, tmdbApiKey);
    if (tmdb.length > 0) return tmdb[0];
  }

  const [tv, ani] = await Promise.all([searchTVMaze(title), searchAniList(title)]);

  if (preferredType === 'series' && tv.length > 0) return tv[0];

  const norm = title.toLowerCase().trim();
  const exactAni = ani.find((a) => a.title.toLowerCase() === norm);
  if (exactAni) return exactAni;
  const exactTv = tv.find((t) => t.title.toLowerCase() === norm);
  if (exactTv) return exactTv;

  if (ani.length > 0 && tv.length === 0) return ani[0];
  if (tv.length > 0) return tv[0];
  return ani[0] || null;
}

export async function searchCatalogOnline(
  query: string,
  tmdbApiKey?: string
): Promise<EnrichedMetadata[]> {
  if (!query.trim()) return [];
  const tasks: Promise<EnrichedMetadata[]>[] = [searchAniList(query), searchTVMaze(query)];
  if (tmdbApiKey) tasks.push(searchTMDB(query, tmdbApiKey));
  const groups = await Promise.all(tasks);
  const combined = groups.flat();
  const seen = new Set<string>();
  return combined.filter((item) => {
    const key = `${item.title.toLowerCase()}-${item.type}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
