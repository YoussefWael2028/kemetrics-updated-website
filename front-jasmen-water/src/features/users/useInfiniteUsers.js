import { useEffect, useMemo } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getUsers } from "../../services/apiUsers";

function matchesSearch(user, term) {
  if (!term) return true;
  const haystack = [user?.userName, user?.email, user?.roomNumber]
    .filter((value) => value !== undefined && value !== null)
    .join(" ")
    .toLowerCase();
  return haystack.includes(term);
}

function matchesStatus(user, status) {
  if (status === "open") return Boolean(user?.status);
  if (status === "closed") return !user?.status;
  return true;
}

export function useInfiniteUsers({ search = "", status = "all" } = {}) {
  const term = search.trim().toLowerCase();
  const isFiltering = Boolean(term) || status !== "all";

  const query = useInfiniteQuery({
    queryKey: ["UsersData", "infinite"],
    queryFn: ({ pageParam }) => getUsers(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage?.currentPage < lastPage?.totalPages
        ? lastPage.currentPage + 1
        : undefined,
    staleTime: 60 * 1000,
  });

  const {
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    isFetchNextPageError,
  } = query;

  useEffect(() => {
    if (
      isFiltering &&
      hasNextPage &&
      !isFetchingNextPage &&
      !isFetchNextPageError
    )
      fetchNextPage();
  }, [
    isFiltering,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  ]);

  const allUsers = useMemo(
    () => query.data?.pages.flatMap((page) => page?.users ?? []) ?? [],
    [query.data],
  );

  const users = useMemo(
    () =>
      allUsers.filter(
        (user) => matchesSearch(user, term) && matchesStatus(user, status),
      ),
    [allUsers, term, status],
  );

  return {
    isLoading: query.isPending,
    error: query.data ? null : query.error,
    users,
    totalCount: query.data?.pages?.[0]?.totalUsers ?? allUsers.length,
    isFiltering,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  };
}