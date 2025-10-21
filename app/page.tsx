"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { WalletCard } from "@/components/wallet-card";
import { PortfolioChart } from "@/components/portfolio-chart";
import { TransactionTable } from "@/components/transaction-table";
import { EmptyState } from "@/components/empty-state";
import { AddWalletModal } from "@/components/add-wallet-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  useWallets,
  useAddWallet,
  useBatchAddWallets,
  useSmartUpdateWallet,
  useSmartUpdateAll,
} from "@/hooks/use-wallets";
import { useStats, useHealth } from "@/hooks/use-stats";
import { formatNumber, formatCurrency } from "@/lib/utils";
import {
  Wallet,
  TrendingUp,
  Coins,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

export default function DashboardPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshingWallet, setRefreshingWallet] = useState<string | null>(null);

  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: health } = useHealth();
  const { data: walletsData, isLoading: walletsLoading } = useWallets(10, 0);
  const addWalletMutation = useAddWallet();
  const batchAddWalletsMutation = useBatchAddWallets();
  const smartUpdateWalletMutation = useSmartUpdateWallet();
  const smartUpdateAllMutation = useSmartUpdateAll();

  // Auto smart update every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (walletsData?.data && walletsData.data.length > 0) {
        smartUpdateAllMutation.mutate(undefined, {
          onError: (error) => {
            console.error("Smart update failed:", error);
          },
        });
      }
    }, 60000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walletsData?.data]);

  const handleAddWallets = async (addresses: string[], labels?: string[]) => {
    if (addresses.length === 1) {
      await addWalletMutation.mutateAsync({
        address: addresses[0],
        label: labels?.[0],
      });
    } else {
      // Format for batch add according to Postman collection
      await batchAddWalletsMutation.mutateAsync({
        wallets: addresses.map((address, index) => ({
          address,
          label: labels?.[index],
        })),
        processImmediately: false,
      });
    }
  };

  const handleRefreshWallet = async (address: string) => {
    setRefreshingWallet(address);
    try {
      await smartUpdateWalletMutation.mutateAsync(address);
      toast.success("Wallet refreshed successfully");
    } catch (error) {
      toast.error("Failed to refresh wallet");
    } finally {
      setRefreshingWallet(null);
    }
  };

  const wallets = Array.isArray(walletsData?.data) ? walletsData.data : [];
  const allTokens = wallets.flatMap((w) => w.tokens || []);
  const allTransactions = wallets
    .flatMap((w) => w.transactions || [])
    .slice(0, 10);

  const isLoading = statsLoading || walletsLoading;

  return (
    <div className="min-h-screen bg-background">
      <Header onAddWallet={() => setShowAddModal(true)} />

      <main className="container py-8">
        {/* Health Status Banner */}
        {health && health.status !== "ok" && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <div>
                <p className="font-medium">API Health Check</p>
                <p className="text-sm text-muted-foreground">
                  Database: {health?.database?.status || "Unknown"}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Stats Overview */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Wallets
                </CardTitle>
                <Wallet className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading
                    ? "..."
                    : formatNumber(stats?.totalWallets || 0, 0)}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Balance
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? "..." : formatNumber(stats?.totalBalance || 0)}{" "}
                  TRX
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Tokens
                </CardTitle>
                <Coins className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {isLoading ? "..." : formatNumber(stats?.totalTokens || 0, 0)}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Main Content */}
        {wallets.length === 0 && !isLoading ? (
          <EmptyState onAction={() => setShowAddModal(true)} />
        ) : (
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Wallets Grid */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Your Wallets</h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => smartUpdateAllMutation.mutate()}
                  disabled={smartUpdateAllMutation.isPending}
                >
                  <RefreshCw
                    className={`h-4 w-4 mr-2 ${
                      smartUpdateAllMutation.isPending ? "animate-spin" : ""
                    }`}
                  />
                  Sync All
                </Button>
              </div>

              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-48 rounded-lg border bg-card animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {wallets.map((wallet) => (
                    <WalletCard
                      key={wallet.address}
                      wallet={wallet}
                      onRefresh={handleRefreshWallet}
                      isRefreshing={refreshingWallet === wallet.address}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Charts and Transactions */}
            <div className="space-y-6">
              {allTokens.length > 0 && (
                <PortfolioChart
                  tokens={allTokens}
                  title="Portfolio Distribution"
                />
              )}

              {allTransactions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Transactions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <TransactionTable transactions={allTransactions} />
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </main>

      <AddWalletModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
        onAdd={handleAddWallets}
      />
    </div>
  );
}
