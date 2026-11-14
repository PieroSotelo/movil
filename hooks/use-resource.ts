import { useCallback, useEffect, useState } from 'react';

export function useResource<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    loader()
      .then(setData)
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason : new Error('Error desconocido'));
      })
      .finally(() => setLoading(false));
  }, [loader]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [reload]);

  return {
    data,
    error,
    loading,
    reload,
  };
}
