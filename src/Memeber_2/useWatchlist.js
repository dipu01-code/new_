import { useEffect, useState } from 'react';
import { normalizeTitle } from '../Member_3/tmdbApi';

const STORAGE_KEY = 'netflix-clone-watchlist';

function readWatchlist() {
  try {
    const savedValue = localStorage.getItem(STORAGE_KEY);
    return savedValue ? JSON.parse(savedValue) : [];
  } catch {
    return [];
  }
}

export default function useWatchlist() {
  const [items, setItems] = useState(() => readWatchlist().map(normalizeTitle));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    function syncItems() {
      setItems(readWatchlist().map(normalizeTitle));
    }

    window.addEventListener('storage', syncItems);
    window.addEventListener('watchlist-updated', syncItems);

    return () => {
      window.removeEventListener('storage', syncItems);
      window.removeEventListener('watchlist-updated', syncItems);
    };
  }, []);

  function isInWatchlist(id) {
    return items.some((item) => item.id === id);
  }

  function toggleWatchlist(item) {
    setItems((previous) => {
      if (previous.some((savedItem) => savedItem.id === item.id)) {
        return previous.filter((savedItem) => savedItem.id !== item.id);
      }

      return [...previous, normalizeTitle(item)];
    });

    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('watchlist-updated'));
    }, 0);
  }

  return {
    items,
    isInWatchlist,
    toggleWatchlist,
  };
}
