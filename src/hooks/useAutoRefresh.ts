"use client"

import { useEffect, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import type { RootState } from "../store/store"
import { updatePrices, setError } from "../store/portfolioSlice"
import { fetchTokenPrices } from "../services/coingecko"

export function useAutoRefresh(intervalMs = 60000) {
  // Default 1 minute
  const dispatch = useDispatch()
  const tokens = useSelector((state: RootState) => state.portfolio.tokens)
  const intervalRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    const refreshPrices = async () => {
      if (tokens.length === 0) return

      try {
        const tokenIds = tokens.map((token) => token.id).join(",")
        const updatedTokens = await fetchTokenPrices(tokenIds)
        dispatch(updatePrices(updatedTokens))
      } catch (error) {
        console.error("Auto-refresh failed:", error)
        dispatch(setError("Failed to refresh prices automatically"))
      }
    }

    // Initial refresh
    if (tokens.length > 0) {
      refreshPrices()
    }

    // Set up interval
    intervalRef.current = setInterval(refreshPrices, intervalMs)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [tokens.length, intervalMs, dispatch])

  return {
    forceRefresh: async () => {
      if (tokens.length === 0) return

      try {
        const tokenIds = tokens.map((token) => token.id).join(",")
        const updatedTokens = await fetchTokenPrices(tokenIds)
        dispatch(updatePrices(updatedTokens))
      } catch (error) {
        console.error("Manual refresh failed:", error)
        dispatch(setError("Failed to refresh prices"))
      }
    },
  }
}
