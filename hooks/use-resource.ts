import { useCallback, useEffect, useRef, useState } from 'react';

export function useResource<T>(loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const activeRequestIdRef = useRef(0);

  const reload = useCallback(() => {
    const currentRequestId = ++activeRequestIdRef.current;
    setLoading(true);
    setError(null);

    loader()
      .then((result) => {
        // Guarda de solicitud vigente: evitar que respuestas obsoletas sobrescriban datos recientes
        if (currentRequestId === activeRequestIdRef.current) {
          setData(result);
        }
      })
      .catch((reason: unknown) => {
        if (currentRequestId === activeRequestIdRef.current) {
          setError(reason instanceof Error ? reason : new Error('Error desconocido'));
        }
      })
      .finally(() => {
        if (currentRequestId === activeRequestIdRef.current) {
          setLoading(false);
        }
      });
  }, [loader]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();

    const activeRef = activeRequestIdRef;
    // Limpieza al desmontar: descarta promesas pendientes
    return () => {
      activeRef.current++;
    };
  }, [reload]);

  return {
    data,
    error,
    loading,
    reload,
  };
}

export default useResource;
