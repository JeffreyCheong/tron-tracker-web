import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api-client"
import type { AddWalletRequest, BatchWalletRequest } from "@/types"

export function useWallets(limit = 50, offset = 0) {
  return useQuery({
    queryKey: ["wallets", limit, offset],
    queryFn: () => apiClient.getWallets(limit, offset),
  })
}

export function useWallet(address: string) {
  return useQuery({
    queryKey: ["wallet", address],
    queryFn: () => apiClient.getWallet(address),
    enabled: !!address,
  })
}

export function useWalletTokens(address: string) {
  return useQuery({
    queryKey: ["wallet-tokens", address],
    queryFn: () => apiClient.getWalletTokens(address),
    enabled: !!address,
  })
}

export function useWalletTransactions(address: string, limit = 50, offset = 0) {
  return useQuery({
    queryKey: ["wallet-transactions", address, limit, offset],
    queryFn: () => apiClient.getWalletTransactions(address, limit, offset),
    enabled: !!address,
  })
}

export function useAddWallet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (wallet: AddWalletRequest) => apiClient.addWallet(wallet),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallets"] })
      queryClient.invalidateQueries({ queryKey: ["stats"] })
    },
  })
}

export function useBatchAddWallets() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: BatchWalletRequest) =>
      apiClient.batchAddWallets(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallets"] })
      queryClient.invalidateQueries({ queryKey: ["stats"] })
    },
  })
}

export function useDeleteWallet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (address: string) => apiClient.deleteWallet(address),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallets"] })
      queryClient.invalidateQueries({ queryKey: ["stats"] })
    },
  })
}

export function useBatchDeleteWallets() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (addresses: string[]) =>
      apiClient.batchDeleteWallets(addresses),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallets"] })
      queryClient.invalidateQueries({ queryKey: ["stats"] })
    },
  })
}

// Smart Update for individual wallet (RECOMMENDED)
export function useSmartUpdateWallet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (address: string) => apiClient.smartUpdateSpecific([address]),
    onSuccess: (_, address) => {
      queryClient.invalidateQueries({ queryKey: ["wallet", address] })
      queryClient.invalidateQueries({ queryKey: ["wallets"] })
      queryClient.invalidateQueries({ queryKey: ["stats"] })
    },
  })
}

// Smart Update All Wallets (RECOMMENDED for "Sync All")
export function useSmartUpdateAll() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => apiClient.smartUpdateAll(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallets"] })
      queryClient.invalidateQueries({ queryKey: ["stats"] })
    },
  })
}

// Legacy: Direct refresh (kept for backward compatibility)
export function useRefreshWallet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (address: string) => apiClient.refreshWallet(address),
    onSuccess: (_, address) => {
      queryClient.invalidateQueries({ queryKey: ["wallet", address] })
      queryClient.invalidateQueries({ queryKey: ["wallets"] })
      queryClient.invalidateQueries({ queryKey: ["stats"] })
    },
  })
}

