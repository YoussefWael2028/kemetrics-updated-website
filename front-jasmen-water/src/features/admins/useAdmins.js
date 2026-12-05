import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import {
  createAdmin,
  getAdmins,
  getPermissionCatalog,
} from "../../services/apiAdmins";

export function useAdmins(enabled) {
  return useQuery({
    queryKey: ["admins"],
    queryFn: getAdmins,
    enabled,
  });
}

export function usePermissionCatalog(enabled) {
  return useQuery({
    queryKey: ["admin-permissions"],
    queryFn: getPermissionCatalog,
    enabled,
  });
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();
  const [t] = useTranslation();

  const { mutate: create, isPending: isCreating } = useMutation({
    mutationFn: createAdmin,
    onSuccess: () => {
      toast.success(t("admins.createdSuccess"));
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.error || t("admins.createdFailed"));
    },
  });

  return { create, isCreating };
}