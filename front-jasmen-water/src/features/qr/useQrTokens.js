import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  issueQrToken,
  listQrTokens,
  revokeQrToken,
} from "../../services/apiQr";

export function useQrTokens(userId) {
  return useQuery({
    queryKey: ["qrTokens", userId],
    queryFn: () => listQrTokens(userId),
    enabled: Boolean(userId),
    staleTime: 0,
  });
}

export function useIssueQrToken(userId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: issueQrToken,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["qrTokens", userId] }),
  });
}

export function useRevokeQrToken(userId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: revokeQrToken,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["qrTokens", userId] }),
  });
}