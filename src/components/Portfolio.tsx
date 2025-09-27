"use client";

import { useSelector, useDispatch } from "react-redux";
import { useAccount } from "wagmi";
import { useEffect } from "react";
import type { RootState } from "../store/store";
import {
  updateHoldings,
  setLoading,
  setError,
  hydrateFromStorage,
} from "../store/portfolioSlice";
import { PortfolioTotal } from "./PortfolioTotal";
import { WatchlistTable } from "./WatchlistTable";
import { MarketOverview } from "./MarketOverview";
import { WalletPrompt } from "./WalletPrompt";
import { PortfolioSettings } from "./PortfolioSettings";
import { RefreshCw, Plus, Settings } from "lucide-react";
import { useAutoRefresh } from "../hooks/useAutoRefresh";
import { useState } from "react";

interface PortfolioProps {
  onAddToken: () => void;
}

export function Portfolio({ onAddToken }: PortfolioProps) {
  const dispatch = useDispatch();
  const { isConnected } = useAccount();
  const [showSettings, setShowSettings] = useState(false);
  const { tokens, lastUpdated, isLoading, error, isHydrated } = useSelector(
    (state: RootState) => state.portfolio
  );
  const { forceRefresh } = useAutoRefresh(60000); // Auto-refresh every minute

  useEffect(() => {
    if (!isHydrated) {
      dispatch(hydrateFromStorage());
    }
  }, [dispatch, isHydrated]);

  const totalValue = tokens.reduce(
    (sum, token) => sum + token.current_price * token.holdings,
    0
  );

  const handleRefreshPrices = async () => {
    if (tokens.length === 0) return;

    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      await forceRefresh();
    } catch (error) {
      dispatch(setError("Failed to refresh prices"));
      console.error("Error refreshing prices:", error);
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleUpdateHoldings = (tokenId: string, holdings: number) => {
    dispatch(updateHoldings({ id: tokenId, holdings }));
  };

  // Show loading state while hydrating
  if (!isHydrated) {
    return (
      <div className="space-y-6">
        <div className="bg-card border border-border rounded-lg p-8 text-center">
          <div className="animate-pulse">
            <div className="h-4 bg-muted rounded w-48 mx-auto mb-4"></div>
            <div className="h-8 bg-muted rounded w-32 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Market Overview */}
      {/* <MarketOverview /> */}

      {/* Wallet Connection Prompt */}
      {/* {!isConnected && <WalletPrompt />} */}

      {/* Error Display */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="">
        <div className="">
          <PortfolioTotal
            totalValue={totalValue}
            tokens={tokens}
            lastUpdated={lastUpdated}
          />
        </div>
        {/* <div className="flex flex-col gap-4">
          <button
            onClick={onAddToken}
            className="flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-3 rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Token
          </button>
          <button
            onClick={handleRefreshPrices}
            disabled={isLoading || tokens.length === 0}
            className="flex items-center justify-center gap-2 bg-secondary text-secondary-foreground px-4 py-3 rounded-lg hover:bg-secondary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw
              className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh Prices
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center justify-center gap-2 bg-muted text-muted-foreground px-4 py-3 rounded-lg hover:bg-muted/80 transition-colors"
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
        </div> */}
      </div>

      <WatchlistTable
        tokens={tokens}
        handleRefreshPrices={handleRefreshPrices}
        onAddToken={onAddToken}
        onUpdateHoldings={handleUpdateHoldings}
      />

      {/* Settings Modal */}
      <PortfolioSettings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
}
