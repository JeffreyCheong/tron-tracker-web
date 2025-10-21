import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api-client"

export function useStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: () => apiClient.getStats(),
    refetchInterval: 60000, // Refetch every 60 seconds
  })
}

export function useHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: () => apiClient.getHealth(),
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}

