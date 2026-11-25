import { useMemo, useState } from 'react';

export interface UseEntityFilterOptions<T extends { state?: string | null }> {
  items: T[] | null | undefined;
  getSearchText: (item: T) => string;
  initialFilter?: string;
}

export function useEntityFilter<T extends { state?: string | null }>({
  items,
  getSearchText,
  initialFilter = 'Todos',
}: UseEntityFilterOptions<T>) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(initialFilter);

  const filteredItems = useMemo(() => {
    if (!items) return [];
    const normalizedQuery = query.toLowerCase();
    return items.filter((item) => {
      const matchesQuery = getSearchText(item).toLowerCase().includes(normalizedQuery);
      const matchesFilter =
        filter === 'Todos' ||
        (filter === 'Activos' ? item.state === 'A' : item.state !== 'A');
      return matchesQuery && matchesFilter;
    });
  }, [items, query, filter, getSearchText]);

  return {
    query,
    setQuery,
    filter,
    setFilter,
    filteredItems,
  };
}

export default useEntityFilter;
