import { useQuery } from "@tanstack/react-query";
import { getUsers } from "../../services/apiUsers";

async function getAllUsers() {
  const first = await getUsers(1);
  const totalPages = Number(first?.totalPages) || 1;
  if (totalPages <= 1) return first?.users ?? [];

  const rest = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) => getUsers(index + 2)),
  );
  return [first, ...rest].flatMap((page) => page?.users ?? []);
}

export function useAllUsers() {
  const {
    isPending: isLoading,
    data: users,
    error,
  } = useQuery({
    queryKey: ["UsersAll"],
    queryFn: getAllUsers,
  });

  return { isLoading, users, error };
}