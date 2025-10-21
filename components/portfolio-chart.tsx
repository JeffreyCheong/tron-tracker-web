"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Token } from "@/types";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { useMemo, useEffect, useState } from "react";
import { useTokenPrices } from "@/hooks/use-prices";

interface PortfolioChartProps {
  tokens: Token[];
  title?: string;
}

const COLORS = [
  "#3b82f6", // blue-500
  "#10b981", // green-500
  "#f59e0b", // amber-500
  "#ef4444", // red-500
  "#8b5cf6", // violet-500
  "#ec4899", // pink-500
  "#06b6d4", // cyan-500
  "#f97316", // orange-500
];

export function PortfolioChart({
  tokens,
  title = "Token Distribution",
}: PortfolioChartProps) {
  const safeTokens = Array.isArray(tokens) ? tokens : [];
  const [tokensWithPrices, setTokensWithPrices] = useState<Token[]>(safeTokens);

  // Extract unique token symbols
  const tokenSymbols = useMemo(
    () => [...new Set(safeTokens.map((t) => t.symbol))],
    [safeTokens]
  );

  // Fetch prices for all tokens
  const { data: prices } = useTokenPrices(tokenSymbols);

  // Merge prices with tokens
  useEffect(() => {
    if (prices) {
      const updated = safeTokens.map((token) => {
        const price = prices[token.symbol];
        const balance =
          token.balance ||
          (typeof token.amount === "string"
            ? parseFloat(token.amount) / Math.pow(10, token.decimals || 0)
            : token.amount || 0);

        return {
          ...token,
          usdPrice: price,
          usdValue: price ? balance * price : token.usdValue,
        };
      });
      setTokensWithPrices(updated);
    } else {
      setTokensWithPrices(safeTokens);
    }
  }, [prices, safeTokens]);

  const chartData = tokensWithPrices
    .filter((token) => {
      const balance =
        token.balance ||
        (typeof token.amount === "string"
          ? parseFloat(token.amount) / Math.pow(10, token.decimals || 0)
          : token.amount || 0);
      return balance > 0;
    })
    .slice(0, 8) // Top 8 tokens
    .map((token) => {
      const balance =
        token.balance ||
        (typeof token.amount === "string"
          ? parseFloat(token.amount) / Math.pow(10, token.decimals || 0)
          : token.amount || 0);
      return {
        name: token.symbol,
        value: token.usdValue || balance,
        amount: balance,
      };
    });

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[300px] text-muted-foreground">
            No token data available
          </div>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-semibold">{data.name}</p>
          <p className="text-sm text-muted-foreground">
            {formatNumber(data.amount)} tokens
          </p>
          <p className="text-sm font-medium">{formatCurrency(data.value)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) =>
                `${name} ${(percent * 100).toFixed(0)}%`
              }
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
