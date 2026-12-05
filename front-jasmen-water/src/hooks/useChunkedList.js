import { useCallback, useEffect, useMemo, useState } from "react";

export function useChunkedList(items, { chunkSize = 20, resetKey = "" } = {}) {
  const [visibleCount, setVisibleCount] = useState(chunkSize);

  useEffect(() => {
    setVisibleCount(chunkSize);
  }, [resetKey, chunkSize]);

  const visible = useMemo(
    () => (items ?? []).slice(0, visibleCount),
    [items, visibleCount],
  );
  const total = items?.length ?? 0;
  const hasNextPage = visibleCount < total;

  const fetchNextPage = useCallback(() => {
    setVisibleCount((current) => current + chunkSize);
  }, [chunkSize]);

  return { visible, total, hasNextPage, fetchNextPage };
}