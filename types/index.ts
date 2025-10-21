// API Response Types

export interface HealthResponse {
  status: string
  timestamp: string
  database: {
    status: string
  }
}

export interface StatsResponse {
  totalWallets: number
  totalBalance: number
  totalTokens: number
  lastUpdated: string
}

export interface Token {
  symbol: string
  name: string
  address?: string
  contractAddress?: string
  balance?: number
  amount?: string | number
  decimals: number
  usdValue?: number
  usdPrice?: number
  priceChange24h?: number
  percentage?: number
}

export interface TransactionAsset {
  type: string
  symbol: string
  name: string
  amount: string
  decimals: number
  contractAddress?: string
}

export interface Transaction {
  txHash?: string
  hash?: string
  from: string
  to: string
  amount?: number
  value?: string | number
  timestamp: string | number
  type: string
  method?: string
  description?: string
  direction?: string
  status?: string
  asset?: TransactionAsset
  fromAsset?: TransactionAsset | null
  toAsset?: TransactionAsset | null
  tokenSymbol?: string
  blockNumber?: number
}

export interface Wallet {
  address: string
  label?: string
  tag?: string
  trxBalance: number
  balance?: number // Alias for trxBalance
  usdValue?: number
  transactionCount: number
  tokenCount?: number // Alias for transactionCount
  lastUpdated: string
  tokens?: Token[]
  transactions?: Transaction[]
}

export interface WalletDetail extends Wallet {
  tokens: Token[]
  transactions: Transaction[]
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination?: {
    total: number
    page: number
    limit: number
    offset: number
    hasMore: boolean
    totalPages: number
  }
}

export interface ApiResponse<T> {
  success: boolean
  data: T
}

export interface ApiError {
  error: string
  message: string
  statusCode: number
}

// Request Types

export interface AddWalletRequest {
  address: string
  label?: string
  tag?: string
}

export interface BatchWalletRequest {
  wallets: {
    address: string
    label?: string
  }[]
  processImmediately?: boolean
}

export interface UpdateWalletRequest {
  label?: string
  tag?: string
}

export interface RefreshResponse {
  address: string
  success: boolean
  message: string
  updated: boolean
}

export interface SmartUpdateRequest {
  addresses?: string[]
}

export interface SmartUpdateResponse {
  totalProcessed: number
  updated: number
  skipped: number
  failed: number
  results: RefreshResponse[]
}

