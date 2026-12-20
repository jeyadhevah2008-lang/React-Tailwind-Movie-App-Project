import { GENRES, MOCK_MOVIES } from '../data/mockMovies';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY?.trim() || '';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const isLiveApiConfigured = Boolean(API_KEY);

/**
 * Helper to resolve poster or backdrop URLs cleanly for both TMDB live mode
 * and the built-in curated catalog.
 */
export function getImageUrl(path, size = 'w500') {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/posters/')) {
    return path;
  }
  return `${IMAGE_BASE}/${size}${path}`;
}

async function fetchFromTmdb(endpoint, params = {}) {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('language', 'en-US');

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`TMDB request failed (${response.status})`);
  }
  return response.json();
}

export function getGenreNameById(genreId) {
  return GENRES.find((genre) => genre.id === genreId)?.name || 'Movie';
}

export function getAllGenres() {
  return GENRES;
}

export async function getMoviesByCategory(category, page = 1) {
  if (isLiveApiConfigured) {
    const endpointMap = {
      trending: '/trending/movie/week',
      popular: '/movie/popular',
      top_rated: '/movie/top_rated',
    };
    const data = await fetchFromTmdb(endpointMap[category] || '/movie/popular', { page });
    return {
      results: data.results || [],
      page: data.page || 1,
      totalPages: Math.min(data.total_pages || 1, 10),
    };
  }

  const filtered = MOCK_MOVIES.filter((movie) => movie.categories.includes(category));
  return {
    results: filtered,
    page: 1,
    totalPages: 1,
  };
}

export async function getAllCatalogMovies() {
  if (isLiveApiConfigured) {
    const data = await fetchFromTmdb('/discover/movie', {
      sort_by: 'popularity.desc',
      page: 1,
    });
    return data.results || [];
  }
  return MOCK_MOVIES;
}

export async function searchMovies(query, page = 1) {
  const trimmed = query.trim();
  if (!trimmed) {
    return { results: [], page: 1, totalPages: 1 };
  }

  if (isLiveApiConfigured) {
    const data = await fetchFromTmdb('/search/movie', {
      query: trimmed,
      include_adult: 'false',
      page,
    });
    return {
      results: data.results || [],
      page: data.page || 1,
      totalPages: Math.min(data.total_pages || 1, 10),
    };
  }

  const q = trimmed.toLowerCase();
  const matches = MOCK_MOVIES.filter((movie) => {
    const inTitle = movie.title.toLowerCase().includes(q);
    const inOverview = movie.overview.toLowerCase().includes(q);
    const inDirector = movie.director?.toLowerCase().includes(q);
    const inGenres = movie.genres?.some((g) => g.name.toLowerCase().includes(q));
    const inCast = movie.cast?.some((person) => person.toLowerCase().includes(q));
    return inTitle || inOverview || inDirector || inGenres || inCast;
  });

  return {
    results: matches,
    page: 1,
    totalPages: 1,
  };
}

export async function getMovieDetails(id) {
  const numericId = Number(id);

  if (isLiveApiConfigured) {
    const [details, videos, credits, similar] = await Promise.all([
      fetchFromTmdb(`/movie/${numericId}`),
      fetchFromTmdb(`/movie/${numericId}/videos`),
      fetchFromTmdb(`/movie/${numericId}/credits`),
      fetchFromTmdb(`/movie/${numericId}/similar`),
    ]);

    const officialTrailer =
      (videos.results || []).find(
        (v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official
      ) ||
      (videos.results || []).find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
      (videos.results || []).find((v) => v.site === 'YouTube');

    const director =
      (credits.crew || []).find((member) => member.job === 'Director')?.name || 'Unknown';
    const cast = (credits.cast || []).slice(0, 6).map((member) => member.name);

    return {
      ...details,
      genre_ids: (details.genres || []).map((g) => g.id),
      director,
      cast,
      language: (details.original_language || 'en').toUpperCase(),
      trailerKey: officialTrailer?.key || null,
      similar: (similar.results || []).slice(0, 6),
    };
  }

  const movie = MOCK_MOVIES.find((item) => item.id === numericId);
  if (!movie) return null;

  // Similar movies share at least one genre, ordered by number of shared genres and rating
  const similar = MOCK_MOVIES.filter((candidate) => candidate.id !== movie.id)
    .map((candidate) => ({
      movie: candidate,
      overlap: candidate.genre_ids.filter((gid) => movie.genre_ids.includes(gid)).length,
    }))
    .filter((entry) => entry.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap || b.movie.vote_average - a.movie.vote_average)
    .slice(0, 4)
    .map((entry) => entry.movie);

  return {
    ...movie,
    similar,
  };
}
