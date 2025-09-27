"use client"

import { useState, useEffect } from "react"
import { fetchGlobalMarketData } from "../services/coingecko"
import { TrendingUp, TrendingDown, DollarSign, BarChart3 } from "lucide-react"

interface GlobalMarketData {
  total_market_cap: number
  total_volume: number
  market_cap_change_percentage_24h: number
}

export function MarketOverview() {
  const [marketData, setMarketData] = useState<GlobalMarketData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadMarketData = async () => {
      try {
        const data = await fetchGlobalMarketData()
        setMarketData(data)
      } catch (error) {
        console.error("Failed to load market data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadMarketData()
  }, [])

  const formatCurrency = (value: number) => {
    if (value >= 1e12) {
      return `$${(value / 1e12).toFixed(2)}T`
    }
    if (value >= 1e9) {
      return `$${(value / 1e9).toFixed(2)}B`
    }
    if (value >= 1e6) {
      return `$${(value / 1e6).toFixed(2)}M`
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
    }).format(value)
  }

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`
  }

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-lg p-4 md:p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-muted rounded w-32 mb-4"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 bg-muted rounded w-24"></div>
                <div className="h-6 bg-muted rounded w-32"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!marketData) {
    return null
  }

  return (
    <div className="bg-card border border-border rounded-lg p-4 md:p-6">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <BarChart3 className="w-5 h-5" />
        Market Overview
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <DollarSign className="w-4 h-4" />
            Total Market Cap
          </div>
          <div className="text-xl md:text-2xl font-bold">{formatCurrency(marketData.total_market_cap)}</div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <BarChart3 className="w-4 h-4" />
            24h Volume
          </div>
          <div className="text-xl md:text-2xl font-bold">{formatCurrency(marketData.total_volume)}</div>
        </div>

        <div className="space-y-2 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {marketData.market_cap_change_percentage_24h >= 0 ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            Market Cap Change 24h
          </div>
          <div
            className={`text-xl md:text-2xl font-bold ${
              marketData.market_cap_change_percentage_24h >= 0 ? "text-green-500" : "text-red-500"
            }`}
          >
            {formatPercentage(marketData.market_cap_change_percentage_24h)}
          </div>
        </div>
      </div>
    </div>
  )
}
