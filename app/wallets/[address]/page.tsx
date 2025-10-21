"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/header";
import { PortfolioChart } from "@/components/portfolio-chart";
import { TokenList } from "@/components/token-list";
import { TransactionTable } from "@/components/transaction-table";
import { SyncStatus } from "@/components/sync-status";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  useWallet,
  useSmartUpdateWallet,
  useDeleteWallet,
} from "@/hooks/use-wallets";
import { useWalletTransactions } from "@/hooks/use-transactions";
import {
  formatAddress,
  formatNumber,
  formatCurrency,
  formatDate,
  copyToClipboard,
} from "@/lib/utils";
import {
  ArrowLeft,
  Copy,
  ExternalLink,
  RefreshCw,
  Trash2,
  Wallet,
  Coins,
  TrendingUp,
  Clock,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function WalletDetailPage() {
  const params = useParams();
  const router = useRouter();
  const address = params.address as string;
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [transactionPage, setTransactionPage] = useState(1);
  const transactionsPerPage = 20;

  const { data: wallet, isLoading: walletLoading } = useWallet(address);
  const { data: transactionsData, isLoading: transactionsLoading } =
    useWalletTransactions(address, transactionPage, transactionsPerPage);
  const smartUpdateWalletMutation = useSmartUpdateWallet();
  const deleteWalletMutation = useDeleteWallet();

  // Extract tokens from wallet data
  const tokens = Array.isArray(wallet?.tokens) ? wallet.tokens : [];
  // Use paginated transactions from separate query
  const transactions = Array.isArray(transactionsData?.data)
    ? transactionsData.data
    : [];
  const pagination = transactionsData?.pagination;
  const isLoading = walletLoading;

  const handleCopyAddress = () => {
    copyToClipboard(address);
    toast.success("Address copied to clipboard");
  };

  const handleRefresh = async () => {
    try {
      await smartUpdateWalletMutation.mutateAsync(address);
      toast.success("Wallet refreshed successfully");
    } catch (error) {
      toast.error("Failed to refresh wallet");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteWalletMutation.mutateAsync(address);
      toast.success("Wallet deleted successfully");
      router.push("/wallets");
    } catch (error) {
      toast.error("Failed to delete wallet");
    }
  };

  const handleViewOnExplorer = () => {
    window.open(`https://tronscan.org/#/address/${address}`, "_blank");
  };

  const getSyncStatus = (): "ok" | "syncing" | "error" => {
    if (smartUpdateWalletMutation.isPending) return "syncing";
    if (smartUpdateWalletMutation.isError) return "error";
    return "ok";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container py-8">
        {/* Back Button */}
        <Link href="/wallets">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Wallets
          </Button>
        </Link>

        {isLoading ? (
          <div className="space-y-6">
            <div className="h-48 rounded-lg border bg-card animate-pulse" />
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="h-96 rounded-lg border bg-card animate-pulse" />
              <div className="h-96 rounded-lg border bg-card animate-pulse" />
            </div>
          </div>
        ) : wallet ? (
          <>
            {/* Wallet Summary Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="mb-8">
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <Wallet className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl">
                          {wallet.label || "Wallet Details"}
                        </CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-mono text-muted-foreground">
                            {formatAddress(address, 8)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={handleCopyAddress}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <SyncStatus status={getSyncStatus()} />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRefresh}
                        disabled={smartUpdateWalletMutation.isPending}
                      >
                        <RefreshCw
                          className={`h-4 w-4 mr-2 ${
                            smartUpdateWalletMutation.isPending
                              ? "animate-spin"
                              : ""
                          }`}
                        />
                        Sync
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleViewOnExplorer}
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Explorer
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowDeleteDialog(true)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="grid gap-6 md:grid-cols-4">
                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <TrendingUp className="h-4 w-4" />
                        Balance
                      </div>
                      <p className="text-2xl font-bold">
                        {formatNumber(wallet.trxBalance || wallet.balance || 0)}{" "}
                        TRX
                      </p>
                      {wallet.usdValue && (
                        <p className="text-sm text-muted-foreground">
                          {formatCurrency(wallet.usdValue)}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <Coins className="h-4 w-4" />
                        Tokens
                      </div>
                      <p className="text-2xl font-bold">
                        {wallet.tokens?.length ||
                          wallet.tokenCount ||
                          wallet.transactionCount ||
                          0}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {tokens.length} unique
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <Clock className="h-4 w-4" />
                        Last Updated
                      </div>
                      <p className="text-sm font-medium">
                        {formatDate(wallet.lastUpdated)}
                      </p>
                    </div>

                    <div>
                      {wallet.tag && typeof wallet.tag === "string" && (
                        <>
                          <div className="text-sm text-muted-foreground mb-1">
                            Tag
                          </div>
                          <Badge variant="secondary">{wallet.tag}</Badge>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Tokens and Chart */}
            <div className="grid gap-6 lg:grid-cols-2 mb-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Token Holdings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <TokenList tokens={tokens} />
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                {tokens.length > 0 && (
                  <PortfolioChart tokens={tokens} title="Token Distribution" />
                )}
              </motion.div>
            </div>

            {/* Transactions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Transaction History</CardTitle>
                </CardHeader>
                <CardContent>
                  <TransactionTable
                    transactions={transactions}
                    walletAddress={address}
                    pagination={pagination as any}
                    onPageChange={setTransactionPage}
                    isLoading={transactionsLoading}
                  />
                </CardContent>
              </Card>
            </motion.div>
          </>
        ) : (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <p className="text-muted-foreground">Wallet not found</p>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Wallet</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this wallet? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteWalletMutation.isPending}
            >
              {deleteWalletMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
