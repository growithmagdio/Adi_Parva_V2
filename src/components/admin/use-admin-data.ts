'use client';

import * as React from 'react';
import { backend } from '@/lib/admin/backend';

/** Small loader: runs `fn` on mount and exposes reload(). */
export function useAdminData<T>(fn: () => Promise<T>, initial: T) {
  const [data, setData] = React.useState<T>(initial);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const fnRef = React.useRef(fn);
  fnRef.current = fn;

  const reload = React.useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await fnRef.current());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load data.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    reload();
  }, [reload]);

  return { data, setData, loading, error, reload };
}

export const useProducts = () => useAdminData(() => backend.listProducts(), []);
