"use client";

import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { addToken } from "../store/portfolioSlice";
import {
  searchTokens,
  fetchTrendingTokens,
  type CoinGeckoToken,
} from "../services/coingecko";
import { X, Search, Loader2 } from "lucide-react";

interface AddTokenModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddTokenModal({ isOpen, onClose }: AddTokenModalProps) {
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CoinGeckoToken[]>([]);
  const [trending, setTrending] = useState<CoinGeckoToken[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isOpen) return;
    setQuery("");
    setResults([]);
    setSelected(new Set());
    setLoading(true);
    fetchTrendingTokens()
      .then((t) => setTrending(t))
      .finally(() => setLoading(false));
  }, [isOpen]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    let mounted = true;
    setLoading(true);
    searchTokens(query)
      .then((r) => {
        if (mounted) setResults(r);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [query]);

  if (!isOpen) return null;

  const list = query ? results : trending;

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAdd = () => {
    selected.forEach((id) => {
      const token =
        results.find((t) => t.id === id) || trending.find((t) => t.id === id);
      if (token) dispatch(addToken(token as any));
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-2xl bg-[#212124] border border-border rounded-2xl shadow-lg overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-muted-foreground" />
              </div>
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tokens (e.g., ETH, SOL)..."
                className="w-full bg-transparent pl-10 pr-4 py-2 text-sm outline-none"
              />
            </div>
          </div>

          <button
            onClick={onClose}
            className="ml-3 p-2 rounded-md hover:bg-muted/60"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="max-h-[48vh] overflow-y-auto divide-y divide-border">
          <div className="px-4 py-3 text-xs text-muted-foreground">
            Trending
          </div>

          {loading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : list.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              No tokens found
            </div>
          ) : (
            list.map((token) => (
              <div
                key={token.id}
                onClick={() => toggleSelect(token.id)}
                className={`flex items-center gap-3 px-4 py-3 hover:bg-muted cursor-pointer ${
                  selected.has(token.id) ? "bg-primary/6" : ""
                }`}
              >
                <img
                  src={token.image || "/placeholder.svg"}
                  alt={token.name}
                  className="w-8 h-8 rounded-full"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {token.name}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {token.symbol.toUpperCase()}
                  </div>
                </div>
                <div>
                  <input
                    type="checkbox"
                    checked={selected.has(token.id)}
                    readOnly
                    className="w-4 h-4"
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-3 border-t border-border flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            {query
              ? `${results.length} result${results.length !== 1 ? "s" : ""}`
              : `Showing trending — ${trending.length} items`}
          </div>

          <div className="flex items-center gap-3">
            {/* <button
              onClick={onClose}
              className="px-3 py-2 rounded-md bg-muted text-sm text-muted-foreground hover:bg-muted/80"
            >
              Cancel
            </button> */}
            <button
              onClick={handleAdd}
              disabled={selected.size === 0}
              className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add to Watchlist
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
