import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import BackToTop from "./BackToTop";

function SkeletonRows({ count }) {
  return Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className="h-[64px] animate-pulse rounded-xl bg-primary motion-reduce:animate-none"
    />
  ));
}

function InfiniteList({
  label,
  loadedCount,
  hasNextPage,
  isFetchingNextPage = false,
  isError = false,
  fetchNextPage,
  skeletonCount = 3,
  hideFooterWhenEmpty = false,
  showBackToTop = true,
  children,
}) {
  const [t] = useTranslation();
  const hasObserver = typeof IntersectionObserver !== "undefined";
  const sentinelRef = useInfiniteScroll({
    hasNextPage,
    isFetching: isFetchingNextPage,
    fetchNextPage,
    enabled: !isError && hasObserver,
  });

  const previousCount = useRef(loadedCount);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (loadedCount > previousCount.current) {
      setAnnouncement(t("general.resultCount", { count: loadedCount }));
    }
    previousCount.current = loadedCount;
  }, [loadedCount, t]);

  const showEnd =
    !hasNextPage && !isError && !(hideFooterWhenEmpty && !loadedCount);

  return (
    <section aria-label={label} className="flex min-w-0 flex-col gap-[14px]">
      {children}

      <div className="flex flex-col gap-[10px]">
        {isFetchingNextPage && <SkeletonRows count={skeletonCount} />}

        {hasNextPage && hasObserver && !isError && (
          <div ref={sentinelRef} className="h-px w-full" />
        )}

        {hasNextPage && !hasObserver && !isFetchingNextPage && (
          <button
            type="button"
            onClick={fetchNextPage}
            className="min-h-[44px] self-center rounded-xl border border-line bg-primary px-[20px] font-semibold text-textColor hover:bg-secondary"
          >
            {t("general.loadMore")}
          </button>
        )}

        {isError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-center gap-[12px] rounded-xl border border-line bg-primary p-[12px] text-sm"
          >
            <span>{t("general.loadFailed")}</span>
            <button
              type="button"
              onClick={fetchNextPage}
              className="min-h-[44px] rounded-xl bg-brand-gradient px-[20px] font-bold text-white hover:brightness-110"
            >
              {t("general.retry")}
            </button>
          </div>
        )}

        {showEnd && (
          <p className="py-[10px] text-center text-sm text-mutedText">
            {t("general.allLoaded")}
          </p>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
      {showBackToTop && <BackToTop />}
    </section>
  );
}

export default InfiniteList;