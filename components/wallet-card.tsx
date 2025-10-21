"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Wallet as WalletType } from "@/types";
import {
  formatAddress,
  formatNumber,
  formatCurrency,
  formatRelativeTime,
} from "@/lib/utils";
import { Wallet, RefreshCw, Copy, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import Link from "next/link";
import { useTokenPrice } from "@/hooks/use-prices";

interface WalletCardProps {
  wallet: WalletType;
  onRefresh?: (address: string) => void;
  isRefreshing?: boolean;
}

export function WalletCard({
  wallet,
  onRefresh,
  isRefreshing,
}: WalletCardProps) {
  // Fetch TRX price
  const { data: trxPrice } = useTokenPrice("TRX");

  const handleCopy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(wallet.address);
    toast.success("Address copied to clipboard");
  };

  const handleRefresh = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onRefresh?.(wallet.address);
  };

  if (!wallet) return null;

  return (
    <Link href={`/wallets/${wallet.address}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-primary" />
                {wallet.label || formatAddress(wallet.address)}
              </div>
            </CardTitle>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={handleCopy}
              >
                <Copy className="h-3 w-3" />
              </Button>
              {onRefresh && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                >
                  <RefreshCw
                    className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`}
                  />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Address</p>
                <p className="text-sm font-mono">
                  {formatAddress(wallet.address, 6)}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Balance</p>
                  <p className="text-lg font-bold">
                    {formatNumber(wallet.trxBalance || wallet.balance || 0)} TRX
                  </p>
                  {(wallet.usdValue || trxPrice) && (
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(
                        wallet.usdValue ||
                          (trxPrice || 0) *
                            (wallet.trxBalance || wallet.balance || 0)
                      )}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tokens</p>
                  <p className="text-lg font-bold">
                    {wallet.tokens?.length ||
                      wallet.tokenCount ||
                      wallet.transactionCount ||
                      0}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <p className="text-xs">
                    {formatRelativeTime(wallet.lastUpdated)}
                  </p>
                </div>
                {wallet.tag && typeof wallet.tag === "string" && (
                  <Badge variant="secondary">{wallet.tag}</Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </Link>
  );
}
