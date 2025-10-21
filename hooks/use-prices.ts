import { useQuery } from "@tanstack/react-query"
import { coinGeckoClient } from "@/lib/coingecko-client"

export function useTokenPrice(symbol: string) {
  return useQuery({
    queryKey: ["tokenPrice", symbol],
    queryFn: () => coinGeckoClient.getTokenPrice(symbol),
    refetchInterval: 60000, // Refetch every 60 seconds
    staleTime: 30000, // Consider data stale after 30 seconds
    enabled: !!symbol,
  })
}

export function useTokenPrices(symbols: string[]) {
  return useQuery({
    queryKey: ["tokenPrices", symbols.sort().join(",")],
    queryFn: () => coinGeckoClient.getTokenPrices(symbols),
    refetchInterval: 60000, // Refetch every 60 seconds
    staleTime: 30000, // Consider data stale after 30 seconds
    enabled: symbols.length > 0,
  })
}

export function useTokenPriceWithChange(symbol: string) {
  return useQuery({
    queryKey: ["tokenPriceWithChange", symbol],
    queryFn: () => coinGeckoClient.getTokenPriceWithChange(symbol),
    refetchInterval: 60000, // Refetch every 60 seconds
    staleTime: 30000, // Consider data stale after 30 seconds
    enabled: !!symbol,
  })
}

