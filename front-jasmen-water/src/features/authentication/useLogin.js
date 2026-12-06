import { useMutation } from "@tanstack/react-query";
import { login as loginApi } from "../../services/apiAuth";
import { useFinishLogin } from "./useFinishLogin";

export function useLogin() {
  const finishLogin = useFinishLogin();

  const { mutate: login, isPending: isLoading } = useMutation({
    mutationFn: ({ email, password }) => loginApi({ email, password }),
    onSuccess: finishLogin,
  });

  return { login, isLoading };
}