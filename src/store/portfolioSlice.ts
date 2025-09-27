import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { RootState } from "./store"
import { loadPortfolioState, savePortfolioState, type PersistedPortfolioState } from "../utils/storage"

export interface Token {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number
  sparkline_in_7d?: {
    price: number[]
  }
  holdings: number
}

interface PortfolioState {
  tokens: Token[]
  lastUpdated: string | null
  isLoading: boolean
  error: string | null
  isHydrated: boolean // Track if state has been loaded from localStorage
}

const initialState: PortfolioState = {
  tokens: [],
  lastUpdated: null,
  isLoading: false,
  error: null,
  isHydrated: false,
}

const portfolioSlice = createSlice({
  name: "portfolio",
  initialState,
  reducers: {
    hydrateFromStorage: (state) => {
      const persistedState = loadPortfolioState()
      state.tokens = persistedState.tokens
      state.lastUpdated = persistedState.lastUpdated
      state.isHydrated = true
      state.error = null
    },
    addToken: (state, action: PayloadAction<Token>) => {
      const existingToken = state.tokens.find((token) => token.id === action.payload.id)
      if (!existingToken) {
        state.tokens.push({ ...action.payload, holdings: 0 })
        state.error = null
      }
    },
    addMultipleTokens: (state, action: PayloadAction<Token[]>) => {
      action.payload.forEach((newToken) => {
        const existingToken = state.tokens.find((token) => token.id === newToken.id)
        if (!existingToken) {
          state.tokens.push({ ...newToken, holdings: 0 })
        }
      })
      state.error = null
    },
    removeToken: (state, action: PayloadAction<string>) => {
      state.tokens = state.tokens.filter((token) => token.id !== action.payload)
    },
    updateHoldings: (state, action: PayloadAction<{ id: string; holdings: number }>) => {
      const token = state.tokens.find((token) => token.id === action.payload.id)
      if (token) {
        token.holdings = Math.max(0, action.payload.holdings) // Ensure non-negative
      }
    },
    updatePrices: (state, action: PayloadAction<Token[]>) => {
      action.payload.forEach((updatedToken) => {
        const token = state.tokens.find((token) => token.id === updatedToken.id)
        if (token) {
          token.current_price = updatedToken.current_price
          token.price_change_percentage_24h = updatedToken.price_change_percentage_24h
          token.sparkline_in_7d = updatedToken.sparkline_in_7d
          token.image = updatedToken.image // Update image in case it changed
        }
      })
      state.lastUpdated = new Date().toISOString()
      state.error = null
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearError: (state) => {
      state.error = null
    },
    clearAllData: (state) => {
      state.tokens = []
      state.lastUpdated = null
      state.error = null
    },
    importData: (state, action: PayloadAction<PersistedPortfolioState>) => {
      state.tokens = action.payload.tokens
      state.lastUpdated = action.payload.lastUpdated
      state.error = null
    },
  },
})

export const {
  hydrateFromStorage,
  addToken,
  addMultipleTokens,
  removeToken,
  updateHoldings,
  updatePrices,
  setLoading,
  setError,
  clearError,
  clearAllData,
  importData,
} = portfolioSlice.actions

// Enhanced persistence middleware
export const persistPortfolioState = (state: RootState) => {
  if (!state.portfolio.isHydrated) {
    return // Don't save until we've loaded from storage first
  }

  const persistedState: PersistedPortfolioState = {
    tokens: state.portfolio.tokens,
    lastUpdated: state.portfolio.lastUpdated,
    version: 1,
  }

  const success = savePortfolioState(persistedState)
  if (!success) {
    console.warn("Failed to persist portfolio state")
  }
}

export default portfolioSlice.reducer
