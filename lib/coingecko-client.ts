import axios, { AxiosInstance } from "axios"

export interface CoinGeckoPrice {
  usd: number
  usd_24h_change?: number
}

export interface CoinGeckoPriceResponse {
  [key: string]: CoinGeckoPrice
}

class CoinGeckoClient {
  private client: AxiosInstance
  private priceCache: Map<string, { price: CoinGeckoPrice; timestamp: number }> = new Map()
  private readonly CACHE_DURATION = 60000 // 1 minute cache

  constructor() {
    this.client = axios.create({
      baseURL: "https://api.coingecko.com/api/v3",
      timeout: 10000,
    })
  }

  // Map common token symbols to CoinGecko IDs
  private getTokenId(symbol: string): string {
    const symbolMap: Record<string, string> = {
      TRX: "tron",
      USDT: "tether",
      USDC: "usd-coin",
      BTC: "bitcoin",
      ETH: "ethereum",
      BTT: "bittorrent",
      BTTOLD: "bittorrent-old",
      JST: "just",
      SUN: "sun-token",
      NFT: "apenft",
      TUSD: "true-usd",
      USDJ: "just-stablecoin",
      WIN: "wink",
      LIVE: "trondao-live",
    }

    return symbolMap[symbol.toUpperCase()] || symbol.toLowerCase()
  }

  // Get price for a single token
  async getTokenPrice(symbol: string): Promise<number | null> {
    const tokenId = this.getTokenId(symbol)
    
    // Check cache first
    const cached = this.priceCache.get(tokenId)
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.price.usd
    }

    try {
      const { data } = await this.client.get<CoinGeckoPriceResponse>(
        "/simple/price",
        {
          params: {
            ids: tokenId,
            vs_currencies: "usd",
            include_24hr_change: true,
          },
        }
      )

      const price = data[tokenId]
      if (price) {
        this.priceCache.set(tokenId, { price, timestamp: Date.now() })
        return price.usd
      }

      return null
    } catch (error) {
      console.error(`Failed to fetch price for ${symbol}:`, error)
      return null
    }
  }

  // Get prices for multiple tokens (batch request)
  async getTokenPrices(symbols: string[]): Promise<Record<string, number>> {
    const uniqueSymbols = [...new Set(symbols)]
    const tokenIds = uniqueSymbols.map((s) => this.getTokenId(s))
    
    // Check cache for all tokens
    const result: Record<string, number> = {}
    const uncachedIds: string[] = []
    const symbolToIdMap = new Map<string, string>()

    uniqueSymbols.forEach((symbol, index) => {
      const tokenId = tokenIds[index]
      symbolToIdMap.set(tokenId, symbol)
      
      const cached = this.priceCache.get(tokenId)
      if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
        result[symbol] = cached.price.usd
      } else {
        uncachedIds.push(tokenId)
      }
    })

    // Fetch uncached prices
    if (uncachedIds.length > 0) {
      try {
        const { data } = await this.client.get<CoinGeckoPriceResponse>(
          "/simple/price",
          {
            params: {
              ids: uncachedIds.join(","),
              vs_currencies: "usd",
              include_24hr_change: true,
            },
          }
        )

        Object.entries(data).forEach(([tokenId, priceData]) => {
          this.priceCache.set(tokenId, { price: priceData, timestamp: Date.now() })
          const symbol = symbolToIdMap.get(tokenId)
          if (symbol) {
            result[symbol] = priceData.usd
          }
        })
      } catch (error) {
        console.error("Failed to fetch token prices:", error)
      }
    }

    return result
  }

  // Get price with 24h change
  async getTokenPriceWithChange(symbol: string): Promise<{
    price: number
    change24h: number | null
  } | null> {
    const tokenId = this.getTokenId(symbol)
    
    // Check cache first
    const cached = this.priceCache.get(tokenId)
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return {
        price: cached.price.usd,
        change24h: cached.price.usd_24h_change || null,
      }
    }

    try {
      const { data } = await this.client.get<CoinGeckoPriceResponse>(
        "/simple/price",
        {
          params: {
            ids: tokenId,
            vs_currencies: "usd",
            include_24hr_change: true,
          },
        }
      )

      const priceData = data[tokenId]
      if (priceData) {
        this.priceCache.set(tokenId, { price: priceData, timestamp: Date.now() })
        return {
          price: priceData.usd,
          change24h: priceData.usd_24h_change || null,
        }
      }

      return null
    } catch (error) {
      console.error(`Failed to fetch price for ${symbol}:`, error)
      return null
    }
  }

  // Clear cache (useful for manual refresh)
  clearCache() {
    this.priceCache.clear()
  }

  // Get cache size
  getCacheSize(): number {
    return this.priceCache.size
  }
}

export const coinGeckoClient = new CoinGeckoClient()

