'use client';

import { useState, useCallback } from 'react';
import adminAxios from '@/lib/adminAxios';

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>() {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null
  });

  const execute = useCallback(async (
    fn: () => Promise<{ data: any }>,
    onSuccess?: (data: any) => void
  ) => {
    setState(s => ({ ...s, loading: true, error: null }));
    try {
      const response = await fn();
      setState({ data: response.data, loading: false, error: null });
      onSuccess?.(response.data);
      return response.data;
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || 'Something went wrong';
      setState(s => ({ ...s, loading: false, error: message }));
      throw err;
    }
  }, []);

  return { ...state, execute };
}

// Hook: paginated list fetcher
export function usePaginatedData<T>(endpoint: string) {
  const [items,   setItems]   = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [page,    setPage]    = useState(1);
  const [pages,   setPages]   = useState(1);
  const [total,   setTotal]   = useState(0);

  const fetch = useCallback(async (params: Record<string, any> = {}) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await adminAxios.get(endpoint, { params: { page, ...params } });
      // Try to find the array field
      const arr = data.users || data.products || data.orders || data.reviews ||
                  data.coupons || data.categories || data.banners || data.contacts ||
                  data.subscribers || data.data || [];
      setItems(arr);
      setPages(data.pages || 1);
      setTotal(data.total || arr.length);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [endpoint, page]);

  return { items, loading, error, page, pages, total, setPage, fetch };
}
