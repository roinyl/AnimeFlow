import { useCallback, useEffect, useRef, useState } from 'react';
import type { Anime } from '@/src/models/anime';
import { fetchAnimePage } from '@/src/services/anilist';

export const ANIME_GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Romance', 'Sci-Fi', 'Slice of Life'];

export function useAnimeCatalog() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState<string | null>(null);
  const [items, setItems] = useState<Anime[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const requestKey = `${search}\u0000${genre || ''}\u0000${refreshKey}`;
  const activeRequestKey = useRef(requestKey);
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    activeRequestKey.current = requestKey;
  }, [requestKey]);

  useEffect(() => {
    let active = true;
    fetchAnimePage({ page: 1, search, genre }).then((result) => {
      if (!active) return;
      setItems(result.items);
      setHasNextPage(result.hasNextPage);
      setPage(1);
      setError(null);
      setLoadedKey(requestKey);
    }).catch((cause: unknown) => {
      if (!active) return;
      setItems([]);
      setError(cause instanceof Error ? cause.message : 'Impossible de charger le catalogue.');
      setLoadedKey(requestKey);
    });
    return () => { active = false; };
  }, [genre, requestKey, search]);

  const reload = useCallback(() => setRefreshKey((current) => current + 1), []);
  const submitSearch = useCallback(() => setSearch(searchInput.trim()), [searchInput]);

  const loadMore = useCallback(async () => {
    if (!hasNextPage || loading || loadingMore) return;
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const result = await fetchAnimePage({ page: nextPage, search, genre });
      if (activeRequestKey.current !== requestKey) return;
      setItems((current) => [...current, ...result.items]);
      setHasNextPage(result.hasNextPage);
      setPage(nextPage);
    } catch (cause) {
      if (activeRequestKey.current !== requestKey) return;
      setError(cause instanceof Error ? cause.message : 'Impossible de charger la suite.');
    } finally {
      setLoadingMore(false);
    }
  }, [genre, hasNextPage, loading, loadingMore, page, requestKey, search]);

  return {
    items,
    loading,
    loadingMore,
    error,
    hasNextPage,
    searchInput,
    setSearchInput,
    submitSearch,
    genre,
    setGenre,
    reload,
    loadMore,
  };
}
