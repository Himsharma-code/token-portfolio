"use client";

import { useState } from "react";
import type { Token } from "../store/portfolioSlice";
import { Sparkline } from "./Sparkline";
import {
  MoreHorizontal,
  Edit3,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface WatchlistTableProps {
  tokens: Token[];
  onAddToken: () => void;
  handleRefreshPrices: () => void;
  onUpdateHoldings: (tokenId: string, holdings: number) => void;
}

export function WatchlistTable({
  tokens,
  onUpdateHoldings,
  onAddToken,
  handleRefreshPrices,
}: WatchlistTableProps) {
  const [editingToken, setEditingToken] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
  };

  const handleEditHoldings = (token: Token) => {
    setEditingToken(token.id);
    setEditValue(token.holdings.toString());
    setOpenMenu(null);
  };

  const handleSaveHoldings = (tokenId: string) => {
    const newHoldings = Number.parseFloat(editValue) || 0;
    onUpdateHoldings(tokenId, newHoldings);
    setEditingToken(null);
    setEditValue("");
  };

  const handleCancelEdit = () => {
    setEditingToken(null);
    setEditValue("");
  };

  const toggleRowExpansion = (tokenId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(tokenId)) {
      newExpanded.delete(tokenId);
    } else {
      newExpanded.add(tokenId);
    }
    setExpandedRows(newExpanded);
  };

  const paginatedTokens = tokens.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const totalPages = Math.ceil(tokens.length / itemsPerPage);

  if (tokens.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg p-8 text-center">
        <div className="text-muted-foreground">
          <div className="text-lg font-medium mb-2">
            No tokens in your watchlist
          </div>
          <div className="text-sm">
            Add some tokens to start tracking your portfolio
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="  ">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <span className="text-green-400">
            <svg width="20" height="20" fill="currentColor">
              <polygon points="10,2 12.5,7.5 18,8 13.5,12 15,18 10,15 5,18 6.5,12 2,8 7.5,7.5" />
            </svg>
          </span>
          <h2 className="text-lg font-semibold">Watchlist</h2>
        </div>
        <div className="flex gap-2">
          <button
            className="bg-muted text-foreground px-4 py-2 rounded-lg text-sm font-medium border border-border"
            onClick={handleRefreshPrices}
          >
            &#8635; Refresh Prices
          </button>
          <button
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium"
            onClick={onAddToken}
          >
            + Add Token
          </button>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto border border-border rounded-lg">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left p-4 font-medium">Token</th>
              <th className="text-right p-4 font-medium">Price</th>
              <th className="text-right p-4 font-medium">24h %</th>
              <th className="text-center p-4 font-medium">7d Chart</th>
              <th className="text-right p-4 font-medium">Holdings</th>
              <th className="text-right p-4 font-medium">Value</th>
              <th className="text-center p-4 font-medium w-12"></th>
            </tr>
          </thead>
          <tbody>
            {paginatedTokens.map((token) => (
              <tr
                key={token.id}
                className="border-t border-border hover:bg-muted/25"
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={token.image || "/placeholder.svg"}
                      alt={token.name}
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <div className="font-medium">{token.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {token.symbol.toUpperCase()}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-right font-mono">
                  {formatCurrency(token.current_price)}
                </td>
                <td className="p-4 text-right">
                  <span
                    className={`font-medium ${
                      token.price_change_percentage_24h >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {formatPercentage(token.price_change_percentage_24h)}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex justify-center">
                    <Sparkline
                      data={token.sparkline_in_7d?.price || []}
                      color={
                        token.price_change_percentage_24h >= 0
                          ? "#10b981"
                          : "#ef4444"
                      }
                    />
                  </div>
                </td>
                <td className="p-4 text-right">
                  {editingToken === token.id ? (
                    <div className="flex items-center gap-2 justify-end">
                      <input
                        type="number"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="w-20 px-2 py-1 text-sm bg-input border border-border rounded text-right"
                        step="0.000001"
                        min="0"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveHoldings(token.id);
                          if (e.key === "Escape") handleCancelEdit();
                        }}
                      />
                      <button
                        onClick={() => handleSaveHoldings(token.id)}
                        className="text-green-500 hover:text-green-400 text-xs"
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="text-red-500 hover:text-red-400 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <span className="font-mono">
                      {token.holdings.toLocaleString(undefined, {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 6,
                      })}
                    </span>
                  )}
                </td>
                <td className="p-4 text-right font-mono">
                  {formatCurrency(token.current_price * token.holdings)}
                </td>
                <td className="p-4 text-center">
                  <div className="relative">
                    <button
                      onClick={() =>
                        setOpenMenu(openMenu === token.id ? null : token.id)
                      }
                      className="p-1 hover:bg-muted rounded"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                    {openMenu === token.id && (
                      <div className="absolute right-0 top-8 bg-popover border border-border rounded-lg shadow-lg py-1 z-10 min-w-32">
                        <button
                          onClick={() => handleEditHoldings(token)}
                          className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted text-left"
                        >
                          <Edit3 className="w-3 h-3" />
                          Edit Holdings
                        </button>
                        <button
                          onClick={() => {
                            onUpdateHoldings(token.id, 0);
                            setOpenMenu(null);
                          }}
                          className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted text-left text-destructive"
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden">
        {paginatedTokens.map((token) => (
          <div
            key={token.id}
            className="border-b border-border last:border-b-0"
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <img
                    src={token.image || "/placeholder.svg"}
                    alt={token.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1">
                    <div className="font-medium">{token.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {token.symbol.toUpperCase()}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm">
                    {formatCurrency(token.current_price)}
                  </div>
                  <div
                    className={`text-xs ${
                      token.price_change_percentage_24h >= 0
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {formatPercentage(token.price_change_percentage_24h)}
                  </div>
                </div>
                <button
                  onClick={() => toggleRowExpansion(token.id)}
                  className="ml-2 p-1 hover:bg-muted rounded"
                >
                  {expandedRows.has(token.id) ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>

              {expandedRows.has(token.id) && (
                <div className="mt-4 pt-4 border-t border-border space-y-3">
                  {/* 7d Chart */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      7d Chart
                    </span>
                    <Sparkline
                      data={token.sparkline_in_7d?.price || []}
                      color={
                        token.price_change_percentage_24h >= 0
                          ? "#10b981"
                          : "#ef4444"
                      }
                      width={60}
                      height={24}
                    />
                  </div>

                  {/* Holdings */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Holdings
                    </span>
                    {editingToken === token.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="w-24 px-2 py-1 text-sm bg-input border border-border rounded text-right"
                          step="0.000001"
                          min="0"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveHoldings(token.id);
                            if (e.key === "Escape") handleCancelEdit();
                          }}
                        />
                        <button
                          onClick={() => handleSaveHoldings(token.id)}
                          className="text-green-500 hover:text-green-400 text-xs px-2 py-1 bg-green-500/10 rounded"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="text-red-500 hover:text-red-400 text-xs px-2 py-1 bg-red-500/10 rounded"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span className="font-mono text-sm">
                        {token.holdings.toLocaleString(undefined, {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 6,
                        })}
                      </span>
                    )}
                  </div>

                  {/* Value */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Value</span>
                    <span className="font-mono text-sm font-medium">
                      {formatCurrency(token.current_price * token.holdings)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleEditHoldings(token)}
                      className="flex items-center gap-2 flex-1 justify-center bg-secondary text-secondary-foreground px-3 py-2 rounded-lg hover:bg-secondary/90 transition-colors text-sm"
                    >
                      <Edit3 className="w-3 h-3" />
                      Edit Holdings
                    </button>
                    <button
                      onClick={() => onUpdateHoldings(token.id, 0)}
                      className="flex items-center gap-2 flex-1 justify-center bg-destructive/10 text-destructive px-3 py-2 rounded-lg hover:bg-destructive/20 transition-colors text-sm"
                    >
                      <Trash2 className="w-3 h-3" />
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t border-border">
          <div className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, tokens.length)} of{" "}
            {tokens.length} tokens
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm bg-secondary text-secondary-foreground rounded hover:bg-secondary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-3 py-1 text-sm">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm bg-secondary text-secondary-foreground rounded hover:bg-secondary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
