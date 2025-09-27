"use client"

import type { Token } from "../store/portfolioSlice"

export interface PersistedPortfolioState {
  tokens: Token[]
  lastUpdated: string | null
  version: number
}

const STORAGE_KEY = "token-portfolio"
const CURRENT_VERSION = 1

// Default state structure
const defaultState: PersistedPortfolioState = {
  tokens: [],
  lastUpdated: null,
  version: CURRENT_VERSION,
}

// Validate token structure
const isValidToken = (token: any): token is Token => {
  return (
    typeof token === "object" &&
    token !== null &&
    typeof token.id === "string" &&
    typeof token.symbol === "string" &&
    typeof token.name === "string" &&
    typeof token.image === "string" &&
    typeof token.current_price === "number" &&
    typeof token.price_change_percentage_24h === "number" &&
    typeof token.holdings === "number" &&
    token.holdings >= 0
  )
}

// Validate persisted state structure
const isValidPersistedState = (state: any): state is PersistedPortfolioState => {
  return (
    typeof state === "object" &&
    state !== null &&
    Array.isArray(state.tokens) &&
    state.tokens.every(isValidToken) &&
    (state.lastUpdated === null || typeof state.lastUpdated === "string") &&
    typeof state.version === "number"
  )
}

// Migrate old data structures to current version
const migrateState = (state: any): PersistedPortfolioState => {
  // Handle legacy state without version
  if (!state.version) {
    return {
      tokens: Array.isArray(state.tokens) ? state.tokens.filter(isValidToken) : [],
      lastUpdated: state.lastUpdated || null,
      version: CURRENT_VERSION,
    }
  }

  // Future migrations can be added here
  switch (state.version) {
    case 1:
      return state
    default:
      console.warn(`Unknown state version: ${state.version}, using default state`)
      return defaultState
  }
}

// Load state from localStorage with validation and migration
export const loadPortfolioState = (): PersistedPortfolioState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return defaultState
    }

    const parsed = JSON.parse(stored)
    const migrated = migrateState(parsed)

    if (isValidPersistedState(migrated)) {
      return migrated
    } else {
      console.warn("Invalid persisted state structure, using default state")
      return defaultState
    }
  } catch (error) {
    console.error("Failed to load portfolio state from localStorage:", error)
    return defaultState
  }
}

// Save state to localStorage with error handling
export const savePortfolioState = (state: PersistedPortfolioState): boolean => {
  try {
    // Validate state before saving
    if (!isValidPersistedState(state)) {
      console.error("Invalid state structure, cannot save to localStorage")
      return false
    }

    const serialized = JSON.stringify(state)
    localStorage.setItem(STORAGE_KEY, serialized)
    return true
  } catch (error) {
    console.error("Failed to save portfolio state to localStorage:", error)

    // Handle quota exceeded error
    if (error instanceof Error && error.name === "QuotaExceededError") {
      console.warn("localStorage quota exceeded, attempting to clear old data")
      try {
        localStorage.removeItem(STORAGE_KEY)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        return true
      } catch (retryError) {
        console.error("Failed to save even after clearing storage:", retryError)
      }
    }

    return false
  }
}

// Clear all persisted data
export const clearPortfolioState = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error("Failed to clear portfolio state:", error)
  }
}

// Export/import functionality for backup
export const exportPortfolioData = (): string => {
  const state = loadPortfolioState()
  return JSON.stringify(state, null, 2)
}

export const importPortfolioData = (jsonData: string): boolean => {
  try {
    const parsed = JSON.parse(jsonData)
    const migrated = migrateState(parsed)

    if (isValidPersistedState(migrated)) {
      return savePortfolioState(migrated)
    } else {
      console.error("Invalid import data structure")
      return false
    }
  } catch (error) {
    console.error("Failed to import portfolio data:", error)
    return false
  }
}

// Get storage usage info
export const getStorageInfo = () => {
  try {
    const state = loadPortfolioState()
    const serialized = JSON.stringify(state)
    const sizeInBytes = new Blob([serialized]).size
    const sizeInKB = (sizeInBytes / 1024).toFixed(2)

    return {
      tokenCount: state.tokens.length,
      sizeInBytes,
      sizeInKB,
      lastUpdated: state.lastUpdated,
      version: state.version,
    }
  } catch (error) {
    console.error("Failed to get storage info:", error)
    return null
  }
}
