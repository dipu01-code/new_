const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

const genreMap = {
  12: 'Adventure',
  16: 'Animation',
  18: 'Drama',
  27: 'Horror',
  28: 'Action',
  35: 'Comedy',
  36: 'History',
  53: 'Thriller',
  80: 'Crime',
  99: 'Documentary',
  878: 'Sci-Fi',
  9648: 'Mystery',
  10402: 'Music',
  10749: 'Romance',
  10751: 'Family',
  10752: 'War',
  10759: 'Action & Adventure',
  10762: 'Kids',
  10765: 'Sci-Fi & Fantasy',
  10768: 'War & Politics',
  10770: 'TV Movie',
};

export function getImageUrl(path, size = 'w780') {
  if (!path) {
    return 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1200&q=80';
  }

  return `${IMAGE_BASE_URL}/${size}${path}`;
}

export function formatRuntime(runtime) {
  if (!runtime) {
    return '1h 45m';
  }

  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;
  return `${hours}h ${minutes}m`;
}

export function getGenreNames(genreIds = []) {
  return genreIds.map((id) => genreMap[id]).filter(Boolean);
}

export function getTrailerKey(videos = []) {
  const trailer = videos.find(
    (video) => video.site === 'YouTube' && video.type === 'Trailer'
  );

  return trailer?.key || videos[0]?.key || '';
}

export async function tmdbFetch(path, params = {}) {
  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set('api_key', API_KEY);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error('TMDB request failed');
  }

  return response.json();
}

export function normalizeTitle(item) {
  return {
    ...item,
    media_type: item.media_type || (item.first_air_date ? 'tv' : 'movie'),
    title: item.title || item.name || 'Untitled',
    year: (item.release_date || item.first_air_date || '').slice(0, 4) || '2024',
    genreNames: item.genreNames || getGenreNames(item.genre_ids || []),
    matchScore: item.matchScore || Math.floor(Math.random() * 25) + 75,
    runtimeLabel:
      item.runtimeLabel || formatRuntime(item.runtime || item.episode_run_time?.[0] || 105),
    backdropUrl:
      item.backdropUrl || getImageUrl(item.backdrop_path || item.poster_path, 'w1280'),
    posterUrl: item.posterUrl || getImageUrl(item.poster_path || item.backdrop_path, 'w500'),
  };
}

export async function fetchDetails(id, mediaType = 'movie') {
  const data = await tmdbFetch(`/${mediaType}/${id}`, {
    append_to_response: 'videos,credits,images,similar',
  });

  return normalizeTitle({
    ...data,
    logoPath: data.images?.logos?.[0]?.file_path
      ? getImageUrl(data.images.logos[0].file_path, 'w500')
      : '',
    videos: data.videos?.results || [],
    cast: data.credits?.cast || [],
    similar: (data.similar?.results || []).map(normalizeTitle),
    genresDetailed: data.genres || [],
    runtime: data.runtime || data.episode_run_time?.[0] || 105,
    overview: data.overview,
    seasons: data.seasons || [],
    number_of_seasons: data.number_of_seasons || 0,
  });
}

export async function fetchSeasonEpisodes(showId, seasonNumber) {
  return tmdbFetch(`/tv/${showId}/season/${seasonNumber}`);
}

export { genreMap };
