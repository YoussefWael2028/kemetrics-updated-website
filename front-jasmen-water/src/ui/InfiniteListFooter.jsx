import { useTranslation } from "react-i18next";

function SkeletonRows({ count }) {
  return Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className="h-[64px] animate-pulse rounded-xl bg-primary motion-reduce:animate-none"
    />
  ));
}

function InfiniteListFooter({
  sentinelRef,
  hasNextPage,
  isFetchingNextPage,
  isEmpty = false,
  skeletonCount = 3,
}) {
  const [t] = useTranslation();

  if (isEmpty) return null;

  return (
    <div className="flex flex-col gap-[10px]" aria-live="polite">
      {isFetchingNextPage && (
        <>
          <span className="sr-only">{t("general.loading")}</span>
          <SkeletonRows count={skeletonCount} />
        </>
      )}
      {hasNextPage && <div ref={sentinelRef} className="h-px w-full" />}
      {!hasNextPage && (
        <p className="py-[10px] text-center text-sm text-mutedText">
          {t("general.allLoaded")}
        </p>
      )}
    </div>
  );
}

export default InfiniteListFooter;