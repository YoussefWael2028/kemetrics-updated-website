import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export function useFinishLogin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useCallback(
    (response) => {
      const { user: userData, role } = response;
      const decodedToken = jwtDecode(userData?.token);

      localStorage.setItem("WATER_USER_TOKEN", userData?.token);
      queryClient.setQueryData(["user"], {
        ...userData,
        role,
        type: Boolean(decodedToken?.isAdmin),
        id: decodedToken?._id,
        adminRole:
          decodedToken?.role ||
          userData?.role ||
          (decodedToken?.isAdmin ? "admin" : "client"),
        permissions: decodedToken?.permissions || userData?.permissions || [],
      });

      navigate("/", { replace: true });
    },
    [queryClient, navigate],
  );
}