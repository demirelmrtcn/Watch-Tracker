const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

function getApiKey(): string | null {
  return process.env.TMDB_API_KEY || null;
}

export interface TMDBSearchResult {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  media_type: "movie" | "tv";
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  genre_ids: number[];
}

export interface TMDBMovieDetail {
  id: number;
  title: string;
  original_title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  vote_average: number;
  runtime: number;
  genres: { id: number; name: string }[];
}

export interface TMDBTVDetail {
  id: number;
  name: string;
  original_name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  first_air_date: string;
  vote_average: number;
  episode_run_time: number[];
  genres: { id: number; name: string }[];
  number_of_seasons: number;
  seasons: TMDBSeason[];
}

export interface TMDBSeason {
  id: number;
  season_number: number;
  name: string;
  episode_count: number;
  poster_path: string | null;
  air_date: string | null;
}

import https from 'https';

async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T | null> {
  const apiKey = getApiKey();
  if (!apiKey) return null;

  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "tr-TR");
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  return new Promise((resolve) => {
    const options = {
      hostname: '99.84.152.32', // Cloudfront IP bypassing DNS block in Turkey
      port: 443,
      path: url.pathname + url.search,
      method: 'GET',
      headers: {
        'Host': 'api.themoviedb.org',
        'Accept': 'application/json'
      },
      servername: 'api.themoviedb.org', // SNI
    };

    const req = https.request(options, (res) => {
      if (res.statusCode && (res.statusCode < 200 || res.statusCode >= 300)) {
        console.error(`TMDB Error: ${res.statusCode}`);
        resolve(null);
        return;
      }
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          console.error(`TMDB JSON Parse Error:`, e);
          resolve(null);
        }
      });
    });

    req.on('error', (e) => {
      console.error(`TMDB Catch Error:`, e);
      resolve(null);
    });

    req.end();
  });
}

export async function searchMedia(query: string, type?: "movie" | "tv", page: number = 1): Promise<TMDBSearchResult[]> {
  if (!query.trim()) return [];

  if (type) {
    const data = await tmdbFetch<{ results: TMDBSearchResult[] }>(`/search/${type}`, { query, page: page.toString() });
    return (data?.results || []).map((r) => ({ ...r, media_type: type }));
  }

  const data = await tmdbFetch<{ results: TMDBSearchResult[] }>("/search/multi", { query, page: page.toString() });
  return (data?.results || []).filter((r) => r.media_type === "movie" || r.media_type === "tv");
}

export async function getMovieDetail(tmdbId: number): Promise<TMDBMovieDetail | null> {
  return tmdbFetch<TMDBMovieDetail>(`/movie/${tmdbId}`);
}

export async function getTVDetail(tmdbId: number): Promise<TMDBTVDetail | null> {
  return tmdbFetch<TMDBTVDetail>(`/tv/${tmdbId}`);
}

export function getPosterUrl(path: string | null, size: "w92" | "w154" | "w185" | "w342" | "w500" | "w780" | "original" = "w342"): string {
  if (!path) return "";
  // wsrv.nl kullanarak DNS engelini aş (URL'in başına https:// koymaya gerek yok)
  return `https://wsrv.nl/?url=image.tmdb.org/t/p/${size}${path}`;
}

export function getBackdropUrl(path: string | null, size: "w300" | "w780" | "w1280" | "original" = "w1280"): string {
  if (!path) return "";
  return `https://wsrv.nl/?url=image.tmdb.org/t/p/${size}${path}`;
}
