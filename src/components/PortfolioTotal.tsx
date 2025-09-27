"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import type { Token } from "../store/portfolioSlice";

interface PortfolioTotalProps {
  totalValue: number;
  tokens: Token[];
  lastUpdated: string | null;
}

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#84cc16",
];

export function PortfolioTotal({
  totalValue,
  tokens,
  lastUpdated,
}: PortfolioTotalProps) {
  console.log("tokens :>> ", tokens);
  const chartData = tokens
    ?.filter((token) => token.holdings > 0)
    ?.map((token, i) => ({
      name: token.name,
      symbol: token.symbol.toUpperCase(),
      value: token.current_price * token.holdings,
      color: COLORS[i % COLORS.length],
    }))
    ?.sort((a, b) => b.value - a.value);

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);

  return (
    <div className="bg-card border border-border rounded-xl p-6 flex flex-col md:flex-row md:justify-between gap-8">
      {/* Left: Total */}
      <div className="flex-1">
        <div className="text-muted-foreground text-sm mb-2">
          Portfolio Total
        </div>
        <div className="text-3xl md:text-5xl font-bold mb-2">
          {formatCurrency(totalValue)}
        </div>
        <div className="text-xs text-muted-foreground">
          {lastUpdated
            ? `Last updated: ${new Date(lastUpdated).toLocaleTimeString()}`
            : "Never updated"}
        </div>
      </div>
      {/* Right: Chart & Legend - Side by side layout */}
      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Chart with caption side by side */}
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="w-[200px] h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="symbol"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {chartData.map((entry, i) => (
                    <Cell key={entry.symbol} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Caption side by side with chart */}
          <div className="text-muted-foreground text-sm text-center md:text-left">
            {/* Portfolio Allocation */}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-1 text-xs">
          {chartData.slice(0, 6).map((entry, i) => (
            <div key={entry.symbol} className="flex items-center gap-2">
              <span
                className="inline-block w-3 h-3 rounded-full"
                style={{ background: entry.color }}
              />
              <span className="font-medium" style={{ color: entry.color }}>
                {entry.name} ({entry.symbol})
              </span>
              <span className="text-muted-foreground">
                {((entry.value / totalValue) * 100).toFixed(1)}%
              </span>
            </div>
          ))}
          {chartData.length > 6 && (
            <div className="text-muted-foreground">
              +{chartData.length - 6} more
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
