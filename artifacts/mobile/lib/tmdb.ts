const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";
const API_KEY = process.env.EXPO_PUBLIC_TMDB_API_KEY;

export const tmdbImage = (path: string | null, size: "w200" | "w300" | "w500" | "w780" | "original" = "w500") => {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
};

async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE}${endpoint}`);
  url.searchParams.set("api_key", API_KEY ?? "");
  url.searchParams.set("language", "ar-SA");
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json() as Promise<T>;
}

export interface Movie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date: string;
  genre_ids: number[];
  popularity: number;
  adult: boolean;
}

export interface TVShow {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  first_air_date: string;
  genre_ids: number[];
  popularity: number;
}

export interface MovieDetails extends Movie {
  runtime: number;
  genres: { id: number; name: string }[];
  tagline: string;
  status: string;
  budget: number;
  revenue: number;
  production_companies: { id: number; name: string; logo_path: string | null }[];
  spoken_languages: { name: string; iso_639_1: string }[];
  imdb_id: string | null;
}

export interface TVDetails extends TVShow {
  number_of_seasons: number;
  number_of_episodes: number;
  genres: { id: number; name: string }[];
  tagline: string;
  status: string;
  seasons: Season[];
  episode_run_time: number[];
  created_by: { id: number; name: string }[];
}

export interface Season {
  id: number;
  season_number: number;
  episode_count: number;
  name: string;
  overview: string;
  poster_path: string | null;
  air_date: string;
}

export interface Episode {
  id: number;
  episode_number: number;
  season_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  vote_average: number;
  air_date: string;
  runtime: number | null;
}

export interface Cast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface PaginatedResult<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface Genre {
  id: number;
  name: string;
}

export const tmdb = {
  movies: {
    popular: (page = 1) =>
      tmdbFetch<PaginatedResult<Movie>>("/movie/popular", { page: String(page) }),
    trending: (timeWindow: "day" | "week" = "week") =>
      tmdbFetch<PaginatedResult<Movie>>(`/trending/movie/${timeWindow}`),
    topRated: (page = 1) =>
      tmdbFetch<PaginatedResult<Movie>>("/movie/top_rated", { page: String(page) }),
    nowPlaying: (page = 1) =>
      tmdbFetch<PaginatedResult<Movie>>("/movie/now_playing", { page: String(page) }),
    upcoming: (page = 1) =>
      tmdbFetch<PaginatedResult<Movie>>("/movie/upcoming", { page: String(page) }),
    details: (id: number) =>
      tmdbFetch<MovieDetails>(`/movie/${id}`),
    credits: (id: number) =>
      tmdbFetch<{ cast: Cast[]; crew: Cast[] }>(`/movie/${id}/credits`),
    similar: (id: number) =>
      tmdbFetch<PaginatedResult<Movie>>(`/movie/${id}/similar`),
    search: (query: string, page = 1) =>
      tmdbFetch<PaginatedResult<Movie>>("/search/movie", { query, page: String(page) }),
    byGenre: (genreId: number, page = 1) =>
      tmdbFetch<PaginatedResult<Movie>>("/discover/movie", {
        with_genres: String(genreId),
        sort_by: "popularity.desc",
        page: String(page),
      }),
  },
  tv: {
    popular: (page = 1) =>
      tmdbFetch<PaginatedResult<TVShow>>("/tv/popular", { page: String(page) }),
    trending: (timeWindow: "day" | "week" = "week") =>
      tmdbFetch<PaginatedResult<TVShow>>(`/trending/tv/${timeWindow}`),
    topRated: (page = 1) =>
      tmdbFetch<PaginatedResult<TVShow>>("/tv/top_rated", { page: String(page) }),
    details: (id: number) =>
      tmdbFetch<TVDetails>(`/tv/${id}`),
    credits: (id: number) =>
      tmdbFetch<{ cast: Cast[] }>(`/tv/${id}/credits`),
    similar: (id: number) =>
      tmdbFetch<PaginatedResult<TVShow>>(`/tv/${id}/similar`),
    season: (id: number, seasonNumber: number) =>
      tmdbFetch<{ episodes: Episode[] }>(`/tv/${id}/season/${seasonNumber}`),
    search: (query: string, page = 1) =>
      tmdbFetch<PaginatedResult<TVShow>>("/search/tv", { query, page: String(page) }),
  },
  genres: {
    movies: () => tmdbFetch<{ genres: Genre[] }>("/genre/movie/list"),
    tv: () => tmdbFetch<{ genres: Genre[] }>("/genre/tv/list"),
  },
  search: {
    multi: (query: string, page = 1) =>
      tmdbFetch<PaginatedResult<Movie & TVShow & { media_type: "movie" | "tv" | "person" }>>(
        "/search/multi",
        { query, page: String(page) }
      ),
  },
};
