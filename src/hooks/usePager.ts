import { useEffect, useState } from "react";

export const PAGE_SIZES = [10, 20, 50];

type Source<T> = {
  items: T[];
  hasMore: boolean;
  fetching: boolean;
  fetchMore: () => unknown;
};

// Pages over rows the server hands out in cursor pages. It fetches ahead by one row,
// so "Next" is only enabled when another page really exists.
export function usePager<T>({ items, hasMore, fetching, fetchMore }: Source<T>) {
  const [size, setSize] = useState(PAGE_SIZES[0]);
  const [requested, setPage] = useState(0);
  const lastPage = hasMore ? requested : Math.max(0, Math.ceil(items.length / size) - 1);
  const page = Math.min(requested, lastPage);
  const end = (page + 1) * size;
  const loading = hasMore && items.length <= end;

  useEffect(() => {
    if (loading && !fetching) fetchMore();
  }, [loading, fetching, fetchMore]);

  return {
    rows: items.slice(page * size, end),
    page,
    size,
    loading: loading || fetching,
    showPager: items.length > PAGE_SIZES[0] || hasMore,
    hasPrevious: page > 0,
    hasNext: items.length > end,
    previous: () => setPage(page - 1),
    next: () => setPage(page + 1),
    changeSize: (value: number) => {
      setSize(value);
      setPage(0);
    },
  };
}

export type Pager = ReturnType<typeof usePager>;
