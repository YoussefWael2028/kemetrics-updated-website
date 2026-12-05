import { useEffect, useMemo } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";
import {
  getBuildingDetails,
  assignUserToBuilding,
  unassignUserFromBuilding,
  addUserToBuilding,
  getUnassignedUsers,
} from "../../services/apiBuildings";

export function useBuildingDetails(id) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["buildingDetails", id],
    queryFn: () => getBuildingDetails(id),
    enabled: !!id,
  });

  return {
    building: data,
    isLoading,
    error,
  };
}

export function useAssignUserToBuilding() {
  const queryClient = useQueryClient();

  const { mutate: assignUser, isPending: isAssigning } = useMutation({
    mutationFn: assignUserToBuilding,
    onSuccess: (data) => {
      // Invalidate building details and buildings list
      queryClient.invalidateQueries({
        queryKey: ["buildingDetails"],
      });
      queryClient.invalidateQueries({
        queryKey: ["buildings"],
      });
      queryClient.invalidateQueries({
        queryKey: ["unassignedUsers"],
      });
    },
  });

  return {
    assignUser,
    isAssigning,
  };
}

export function useUnassignUserFromBuilding() {
  const queryClient = useQueryClient();

  const { mutate: unassignUser, isPending: isUnassigning } = useMutation({
    mutationFn: unassignUserFromBuilding,
    onSuccess: (data) => {
      // Invalidate building details and buildings list
      queryClient.invalidateQueries({
        queryKey: ["buildingDetails"],
      });
      queryClient.invalidateQueries({
        queryKey: ["buildings"],
      });
      queryClient.invalidateQueries({
        queryKey: ["unassignedUsers"],
      });
    },
  });

  return {
    unassignUser,
    isUnassigning,
  };
}

export function useAddUserToBuilding() {
  const queryClient = useQueryClient();

  const { mutate: addUser, isPending: isAdding } = useMutation({
    mutationFn: addUserToBuilding,
    onSuccess: (data) => {
      // Invalidate building details and buildings list
      queryClient.invalidateQueries({
        queryKey: ["buildingDetails"],
      });
      queryClient.invalidateQueries({
        queryKey: ["buildings"],
      });
      queryClient.invalidateQueries({
        queryKey: ["unassignedUsers"],
      });
    },
  });

  return {
    addUser,
    isAdding,
  };
}

export function useUnassignedUsers({ limit = 10, loadAll = false } = {}) {
  const query = useInfiniteQuery({
    queryKey: ["unassignedUsers", "infinite", limit],
    queryFn: ({ pageParam }) => getUnassignedUsers(pageParam, limit),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage?.currentPage < lastPage?.totalPages
        ? lastPage.currentPage + 1
        : undefined,
  });

  const {
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    isFetchNextPageError,
  } = query;

  useEffect(() => {
    if (loadAll && hasNextPage && !isFetchingNextPage && !isFetchNextPageError)
      fetchNextPage();
  }, [
    loadAll,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  ]);

  const users = useMemo(
    () => query.data?.pages.flatMap((page) => page?.users ?? []) ?? [],
    [query.data],
  );

  return {
    users,
    totalUnassignedUsers: query.data?.pages?.[0]?.totalUnassignedUsers ?? 0,
    isLoading: query.isPending,
    error: query.data ? null : query.error,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  };
}