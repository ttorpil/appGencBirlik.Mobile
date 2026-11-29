import { useCallback, useEffect, useRef, useState } from 'react';
import { PaginatedResponse } from '../types';

/**
 * Tek seferlik veri çekme: yükleniyor / hata / aşağı çekip yenileme durumlarını yönetir.
 */
export function useApi<T>(fetcher: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fetcher, deps);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const result = await run();
        if (mounted.current) {
          setData(result);
        }
      } catch (err) {
        console.warn('API error:', err);
        if (mounted.current) {
          setError('İçerik yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.');
        }
      } finally {
        if (mounted.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [run],
  );

  useEffect(() => {
    mounted.current = true;
    load();
    return () => {
      mounted.current = false;
    };
  }, [load]);

  return {
    data,
    loading,
    refreshing,
    error,
    reload: () => load(false),
    refresh: () => load(true),
  };
}

/**
 * Sayfalı liste: sonsuz kaydırma + aşağı çekip yenileme.
 */
export function usePaginated<T>(
  fetchPage: (page: number) => Promise<PaginatedResponse<T>>,
  deps: unknown[] = [],
) {
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const mounted = useRef(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fetchPage, deps);

  const load = useCallback(
    async (pageNum: number, mode: 'initial' | 'more' | 'refresh') => {
      if (busy.current) {
        return;
      }
      busy.current = true;
      if (mode === 'initial') {
        setLoading(true);
      } else if (mode === 'more') {
        setLoadingMore(true);
      } else {
        setRefreshing(true);
      }
      setError(null);
      try {
        const res = await run(pageNum);
        if (!mounted.current) {
          return;
        }
        const newItems = res.items || [];
        setItems(prev => (pageNum === 1 ? newItems : [...prev, ...newItems]));
        setPage(pageNum);
        setHasMore(
          res.hasNextPage ?? pageNum < (res.totalPages || 1),
        );
      } catch (err) {
        console.warn('API error:', err);
        if (mounted.current) {
          setError('İçerik yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.');
        }
      } finally {
        busy.current = false;
        if (mounted.current) {
          setLoading(false);
          setLoadingMore(false);
          setRefreshing(false);
        }
      }
    },
    [run],
  );

  useEffect(() => {
    mounted.current = true;
    load(1, 'initial');
    return () => {
      mounted.current = false;
    };
  }, [load]);

  return {
    items,
    loading,
    loadingMore,
    refreshing,
    error,
    hasMore,
    reload: () => load(1, 'initial'),
    refresh: () => load(1, 'refresh'),
    loadMore: () => {
      if (hasMore) {
        load(page + 1, 'more');
      }
    },
  };
}
