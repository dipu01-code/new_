import { useEffect, useState } from 'react';
import {
  fetchDetails,
  getTrailerKey,
  normalizeTitle,
  tmdbFetch,
} from '../Member_3/tmdbApi';

const rowConfigs = [
  { id: 'trending', title: 'Trending Now', path: '/trending/all/week' },
  { id: 'popular', title: 'Popular on Netflix', path: '/movie/popular' },
  { id: 'top-rated', title: 'Top Rated', path: '/movie/top_rated' },
  { id: 'action', title: 'Action Thrillers', path: '/discover/movie', params: { with_genres: '28,53' } },
  { id: 'comedy', title: 'Comedies', path: '/discover/movie', params: { with_genres: '35' } },
  { id: 'scifi', title: 'Sci-Fi & Fantasy', path: '/discover/movie', params: { with_genres: '878,14' } },
  { id: 'docs', title: 'Documentaries', path: '/discover/movie', params: { with_genres: '99' } },
  { id: 'romance', title: 'Romance', path: '/discover/movie', params: { with_genres: '10749' } },
  { id: 'horror', title: 'Horror', path: '/discover/movie', params: { with_genres: '27' } },
  { id: 'anime', title: 'Anime', path: '/discover/tv', params: { with_genres: '16', with_origin_country: 'JP' } },
  { id: 'originals', title: 'Netflix Originals', path: '/discover/tv', params: { with_networks: '213' } },
];

export default function useTMDB() {
  const [rows, setRows] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      try {
        setLoading(true);
        setError('');

        const rowResults = await Promise.all(
          rowConfigs.map(async (row) => {
            const data = await tmdbFetch(row.path, row.params);
            return {
              id: row.id,
              title: row.title,
              items: (data.results || []).slice(0, 18).map(normalizeTitle),
            };
          })
        );

        const featuredIds = rowResults[0]?.items.slice(0, 5) || [];
        const featuredItems = await Promise.all(
          featuredIds.map(async (item) => {
            const details = await fetchDetails(item.id, item.media_type);
            return {
              ...details,
              trailerKey: getTrailerKey(details.videos),
            };
          })
        );

        if (!ignore) {
          setRows(rowResults);
          setFeatured(featuredItems);
        }
      } catch (requestError) {
        if (!ignore) {
          setError('Unable to load TMDB content right now.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      ignore = true;
    };
  }, []);

  return {
    rows,
    featured,
    loading,
    error,
  };
}
