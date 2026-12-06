import { useMutation, useQuery } from "@tanstack/react-query";
import { approveQrSession, getQrSessionInfo } from "../../services/apiQr";

export function useQrSessionInfo(code) {
  return useQuery({
    queryKey: ["qrSession", code],
    queryFn: () => getQrSessionInfo(code),
    enabled: Boolean(code),
    retry: false,
    staleTime: 0,
    gcTime: 0,
  });
}

export function useApproveQrSession() {
  return useMutation({ mutationFn: approveQrSession });
}