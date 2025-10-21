import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api-client"

export function useWalletTransactions(
  address: string,
  page: number = 1,
  limit: number = 20
) {
  const offset = (page - 1) * limit

  return useQuery({
    queryKey: ["walletTransactions", address, page, limit],
    queryFn: () => apiClient.getWalletTransactions(address, limit, offset),
    enabled: !!address,
    staleTime: 30000, // Consider data stale after 30 seconds
  })
}

