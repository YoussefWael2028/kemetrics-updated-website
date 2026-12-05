import { useEffect, useRef } from "react";

export function useInfiniteScroll({
  hasNextPage,
  isFetching,
  fetchNextPage,
  enabled = true,
  rootMargin = "400px",
}) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!enabled || !sentinel || !hasNextPage || isFetching) return undefined;

    if (typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) fetchNextPage();
      },
      { rootMargin },
    );
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [enabled, hasNextPage, isFetching, fetchNextPage, rootMargin]);

  return sentinelRef;
}