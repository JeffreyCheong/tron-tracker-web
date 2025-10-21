import axios, { AxiosInstance, AxiosError } from "axios"
import type {
  HealthResponse,
  StatsResponse,
  Wallet,
  WalletDetail,
  PaginatedResponse,
  Transaction,
  Token,
  AddWalletRequest,
  BatchWalletRequest,
  UpdateWalletRequest,
  RefreshResponse,
  SmartUpdateRequest,
  SmartUpdateResponse,
  ApiError,
  ApiResponse,
} from "@/types"

class ApiClient {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001",
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 30000,
    })

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiError>) => {
        const errorMessage =
          error.response?.data?.message || error.message || "An error occurred"
        return Promise.reject(new Error(errorMessage))
      }
    )
  }

  // Health Check
  async getHealth(): Promise<HealthResponse> {
    const { data } = await this.client.get<HealthResponse>("/api/v1/health")
    return data
  }

  // Status
  async getStatus(): Promise<any> {
    const { data } = await this.client.get<any>("/api/v1/status")
    return data
  }

  // Stats
  async getStats(): Promise<StatsResponse> {
    const { data } = await this.client.get<ApiResponse<StatsResponse>>("/api/v1/stats")
    return data.data
  }

  // Wallets
  async getWallets(
    limit = 50,
    offset = 0
  ): Promise<PaginatedResponse<Wallet>> {
    const { data } = await this.client.get<ApiResponse<{ wallets: Wallet[] }>>(
      "/api/v1/wallets",
      {
        params: { limit, offset },
      }
    )
    // Transform the response to match our expected structure
    return {
      data: data.data.wallets.map(w => ({
        ...w,
        balance: w.trxBalance,
        tokenCount: w.tokens?.length || w.transactionCount || 0,
        // Ensure tag is always a string or undefined, never an object
        tag: typeof w.tag === 'string' ? w.tag : undefined
      })),
      pagination: {
        total: data.data.wallets.length,
        page: 1,
        limit: limit,
        totalPages: 1
      }
    }
  }

  async getWallet(address: string, includeTransactions = true): Promise<WalletDetail> {
    const { data } = await this.client.get<ApiResponse<Wallet>>(
      `/api/v1/wallets/${address}`,
      {
        params: { includeTransactions }
      }
    )
    const wallet = data.data
    
    // Transform tokens to normalize field names
    const tokens = (wallet.tokens || []).map((token: any) => ({
      ...token,
      address: token.contractAddress || token.address,
      balance: typeof token.amount === 'string' 
        ? parseFloat(token.amount) / Math.pow(10, token.decimals || 0)
        : token.balance || token.amount || 0
    }))
    
    // Transform transactions to normalize field names (v3 enhanced format)
    const transactions = (wallet.transactions || []).map((tx: any) => {
      // Use asset.amount if available (already converted), otherwise convert from sun to TRX
      let amount = 0;
      if (tx.asset && tx.asset.amount) {
        amount = parseFloat(tx.asset.amount);
      } else if (typeof tx.value === 'string') {
        amount = parseFloat(tx.value) / 1000000;
      } else if (typeof tx.value === 'number') {
        amount = tx.value / 1000000;
      } else if (tx.amount) {
        amount = typeof tx.amount === 'string' ? parseFloat(tx.amount) / 1000000 : tx.amount / 1000000;
      }
      
      return {
        ...tx,
        txHash: tx.hash || tx.txHash,
        amount: amount,
        status: tx.status || 'success',
        // v3 enhanced fields - keep asset as object
        method: tx.method || tx.type,
        description: tx.description,
        direction: tx.direction,
        asset: tx.asset, // Keep as object
        fromAsset: tx.fromAsset,
        toAsset: tx.toAsset
      };
    })
    
    return {
      ...wallet,
      balance: wallet.trxBalance,
      tokenCount: tokens.length || wallet.transactionCount || 0,
      // Ensure tag is always a string or undefined, never an object
      tag: typeof wallet.tag === 'string' ? wallet.tag : undefined,
      tokens,
      transactions
    }
  }

  async addWallet(wallet: AddWalletRequest): Promise<Wallet> {
    const { data } = await this.client.post<Wallet>("/api/v1/wallets", wallet)
    return data
  }

  async batchAddWallets(request: BatchWalletRequest): Promise<Wallet[]> {
    const { data } = await this.client.post<ApiResponse<any>>(
      "/api/v1/wallets/batch",
      request
    )
    return data.data?.wallets || []
  }

  async updateWallet(
    address: string,
    updates: UpdateWalletRequest
  ): Promise<Wallet> {
    const { data } = await this.client.patch<Wallet>(
      `/api/v1/wallets/${address}`,
      updates
    )
    return data
  }

  async deleteWallet(address: string): Promise<void> {
    await this.client.delete(`/api/v1/wallets/${address}`)
  }

  async batchDeleteWallets(addresses: string[]): Promise<void> {
    await this.client.delete("/api/v1/wallets/batch", {
      data: { addresses },
    })
  }

  // Refresh & Sync
  // Smart Update All Wallets (recommended for "Sync All")
  async smartUpdateAll(): Promise<SmartUpdateResponse> {
    const { data } = await this.client.post<ApiResponse<SmartUpdateResponse>>(
      "/api/v1/wallets/smart-update"
    )
    return data.data
  }

  // Smart Update Specific Wallets (recommended for individual wallet refresh)
  async smartUpdateSpecific(addresses: string[]): Promise<SmartUpdateResponse> {
    const { data } = await this.client.post<ApiResponse<SmartUpdateResponse>>(
      "/api/v1/wallets/smart-update",
      { addresses }
    )
    return data.data
  }

  // Legacy: Direct refresh (use smart update instead for better performance)
  async refreshWallet(address: string): Promise<RefreshResponse> {
    const { data } = await this.client.post<ApiResponse<RefreshResponse>>(
      `/api/v1/wallets/${address}/refresh`
    )
    return data.data
  }

  // Batch Refresh Wallets
  async batchRefreshWallets(addresses: string[]): Promise<RefreshResponse[]> {
    const { data } = await this.client.post<ApiResponse<RefreshResponse[]>>(
      "/api/v1/wallets/batch/refresh",
      { addresses }
    )
    return data.data || []
  }

  // Wallet Details
  async getWalletBalance(address: string): Promise<{ balance: number }> {
    const { data } = await this.client.get<{ balance: number }>(
      `/api/v1/wallets/${address}/balance`
    )
    return data
  }

  async getWalletTokens(address: string): Promise<Token[]> {
    const { data } = await this.client.get<ApiResponse<Token[]>>(
      `/api/v1/wallets/${address}/tokens`
    )
    return data.data || []
  }

  async getWalletTransactions(
    address: string,
    limit = 100,
    offset = 0
  ): Promise<PaginatedResponse<Transaction>> {
    const { data } = await this.client.get<ApiResponse<{
      address: string
      transactions: Transaction[]
      pagination: any
    }>>(
      `/api/v1/wallets/${address}/transactions`,
      {
        params: { limit, offset },
      }
    )
    
    // Transform transactions to use asset.amount (already converted) and map v3 enhanced fields
    const transactions = (data.data.transactions || []).map((tx: any) => {
      // Use asset.amount if available (already converted), otherwise convert from sun to TRX
      let amount = 0;
      if (tx.asset && tx.asset.amount) {
        amount = parseFloat(tx.asset.amount);
      } else if (typeof tx.value === 'string') {
        amount = parseFloat(tx.value) / 1000000;
      } else if (typeof tx.value === 'number') {
        amount = tx.value / 1000000;
      } else if (tx.amount) {
        amount = typeof tx.amount === 'string' ? parseFloat(tx.amount) / 1000000 : tx.amount / 1000000;
      }
      
      return {
        ...tx,
        txHash: tx.hash || tx.txHash,
        amount: amount,
        status: tx.status || 'success',
        // v3 enhanced fields - keep asset as object
        method: tx.method || tx.type,
        description: tx.description,
        direction: tx.direction,
        asset: tx.asset, // Keep as object
        fromAsset: tx.fromAsset,
        toAsset: tx.toAsset
      };
    })
    
    return {
      data: transactions,
      pagination: data.data.pagination
    }
  }
}

export const apiClient = new ApiClient()

