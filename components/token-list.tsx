"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Token } from "@/types";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { useState, useMemo, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Search, TrendingUp, TrendingDown } from "lucide-react";
import { useTokenPrices } from "@/hooks/use-prices";

interface TokenListProps {
  tokens: Token[];
}

export function TokenList({ tokens }: TokenListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [tokensWithPrices, setTokensWithPrices] = useState<Token[]>([]);

  const safeTokens = Array.isArray(tokens) ? tokens : [];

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

  const filteredTokens = tokensWithPrices.filter(
    (token) =>
      token.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      token.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (safeTokens.length === 0) {
    return (
      <div className="flex items-center justify-center h-[200px] border rounded-lg">
        <p className="text-muted-foreground">No tokens found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tokens..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Token</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Balance</TableHead>
              <TableHead className="text-right">Value (USD)</TableHead>
              <TableHead className="text-right">Allocation</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTokens.map((token) => {
              const balance =
                token.balance ||
                (typeof token.amount === "string"
                  ? parseFloat(token.amount) / Math.pow(10, token.decimals || 0)
                  : token.amount || 0);

              return (
                <TableRow key={token.address || token.symbol}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{token.symbol}</p>
                      <p className="text-sm text-muted-foreground">
                        {token.name}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {token.usdPrice ? (
                      <div>
                        <p className="font-medium">
                          {formatCurrency(token.usdPrice)}
                        </p>
                        {token.priceChange24h !== undefined && (
                          <p
                            className={`text-xs flex items-center justify-end gap-1 ${
                              token.priceChange24h >= 0
                                ? "text-green-500"
                                : "text-red-500"
                            }`}
                          >
                            {token.priceChange24h >= 0 ? (
                              <TrendingUp className="h-3 w-3" />
                            ) : (
                              <TrendingDown className="h-3 w-3" />
                            )}
                            {Math.abs(token.priceChange24h).toFixed(2)}%
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">-</p>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <p className="font-medium">{formatNumber(balance)}</p>
                  </TableCell>
                  <TableCell className="text-right">
                    {token.usdValue ? (
                      <p className="font-medium">
                        {formatCurrency(token.usdValue)}
                      </p>
                    ) : (
                      <p className="text-muted-foreground">-</p>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {token.percentage ? (
                      <p className="font-medium">
                        {token.percentage.toFixed(2)}%
                      </p>
                    ) : (
                      <p className="text-muted-foreground">-</p>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
