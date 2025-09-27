const COINGECKO_API_BASE = "https://api.coingecko.com/api/v3"
const RATE_LIMIT_DELAY = 1000 // 1 second between requests
const CACHE_DURATION = 60000 // 1 minute cache

export interface CoinGeckoToken {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number
  sparkline_in_7d?: {
    price: number[]
  }
  market_cap?: number
  total_volume?: number
}

interface CacheEntry {
  data: any
  timestamp: number
}

class CoinGeckoAPI {
  private cache = new Map<string, CacheEntry>()
  private lastRequestTime = 0

  private async makeRequest(url: string, cacheKey?: string): Promise<any> {
    // Check cache first
    if (cacheKey && this.cache.has(cacheKey)) {
      const entry = this.cache.get(cacheKey)!
      if (Date.now() - entry.timestamp < CACHE_DURATION) {
        return entry.data
      }
    }

    // Rate limiting
    const now = Date.now()
    const timeSinceLastRequest = now - this.lastRequestTime
    if (timeSinceLastRequest < RATE_LIMIT_DELAY) {
      await new Promise((resolve) => setTimeout(resolve, RATE_LIMIT_DELAY - timeSinceLastRequest))
    }

    try {
      const response = await fetch(url)
      this.lastRequestTime = Date.now()

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("Rate limit exceeded. Please try again later.")
        }
        throw new Error(`API request failed: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()

      // Cache the result
      if (cacheKey) {
        this.cache.set(cacheKey, {
          data,
          timestamp: Date.now(),
        })
      }

      return data
    } catch (error) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error("Network error occurred")
    }
  }

  async fetchTokenPrices(tokenIds: string): Promise<CoinGeckoToken[]> {
    const url = `${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&ids=${tokenIds}&order=market_cap_desc&per_page=250&page=1&sparkline=true&price_change_percentage=24h`
    const cacheKey = `prices_${tokenIds}`

    return this.makeRequest(url, cacheKey)
  }

  async searchTokens(query: string, page = 1): Promise<CoinGeckoToken[]> {
    // If query looks like a search term, use the search endpoint first
    if (query.length > 2) {
      try {
        const searchUrl = `${COINGECKO_API_BASE}/search?query=${encodeURIComponent(query)}`
        const searchData = await this.makeRequest(searchUrl, `search_${query}`)

        const coinIds = searchData.coins
          .slice((page - 1) * 50, page * 50)
          .map((coin: any) => coin.id)
          .join(",")

        if (coinIds) {
          return this.fetchTokenPrices(coinIds)
        }
      } catch (error) {
        console.warn("Search endpoint failed, falling back to markets endpoint:", error)
      }
    }

    // Fallback to markets endpoint with pagination
    const marketsUrl = `${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=${page}&sparkline=false&price_change_percentage=24h`
    const data = await this.makeRequest(marketsUrl, `markets_${page}`)

    // Filter results by query if provided
    if (query.trim()) {
      return data.filter(
        (token: CoinGeckoToken) =>
          token.name.toLowerCase().includes(query.toLowerCase()) ||
          token.symbol.toLowerCase().includes(query.toLowerCase()),
      )
    }

    return data
  }

  async fetchTrendingTokens(): Promise<CoinGeckoToken[]> {
    const trendingUrl = `${COINGECKO_API_BASE}/search/trending`
    const data = await this.makeRequest(trendingUrl, "trending")

    const trendingIds = data.coins.map((coin: any) => coin.item.id).join(",")
    return this.fetchTokenPrices(trendingIds)
  }

  async fetchGlobalMarketData(): Promise<{
    total_market_cap: number
    total_volume: number
    market_cap_change_percentage_24h: number
  }> {
    const globalUrl = `${COINGECKO_API_BASE}/global`
    const data = await this.makeRequest(globalUrl, "global")

    return {
      total_market_cap: data.data.total_market_cap.usd,
      total_volume: data.data.total_volume.usd,
      market_cap_change_percentage_24h: data.data.market_cap_change_percentage_24h_usd,
    }
  }

  clearCache(): void {
    this.cache.clear()
  }
}

// Export singleton instance
const coinGeckoAPI = new CoinGeckoAPI()

export const fetchTokenPrices = (tokenIds: string) => coinGeckoAPI.fetchTokenPrices(tokenIds)
export const searchTokens = (query: string, page?: number) => coinGeckoAPI.searchTokens(query, page)
export const fetchTrendingTokens = () => coinGeckoAPI.fetchTrendingTokens()
export const fetchGlobalMarketData = () => coinGeckoAPI.fetchGlobalMarketData()
export const clearAPICache = () => coinGeckoAPI.clearCache()
