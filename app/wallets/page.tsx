"use client";

import { useState } from "react";
import { Header } from "@/components/header";
import { AddWalletModal } from "@/components/add-wallet-modal";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useWallets,
  useAddWallet,
  useBatchAddWallets,
  useDeleteWallet,
  useBatchDeleteWallets,
  useSmartUpdateWallet,
} from "@/hooks/use-wallets";
import { useUIStore } from "@/lib/store";
import { formatAddress, formatNumber, formatRelativeTime } from "@/lib/utils";
import {
  Search,
  Trash2,
  RefreshCw,
  ExternalLink,
  CheckSquare,
  Square,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function WalletsPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [walletToDelete, setWalletToDelete] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshingWallet, setRefreshingWallet] = useState<string | null>(null);

  const { data: walletsData, isLoading } = useWallets(50, 0);
  const addWalletMutation = useAddWallet();
  const batchAddWalletsMutation = useBatchAddWallets();
  const deleteWalletMutation = useDeleteWallet();
  const batchDeleteWalletsMutation = useBatchDeleteWallets();
  const smartUpdateWalletMutation = useSmartUpdateWallet();

  const {
    selectedWallets,
    toggleWalletSelection,
    clearSelection,
    selectAll,
    isWalletSelected,
  } = useUIStore();

  const wallets = Array.isArray(walletsData?.data) ? walletsData.data : [];
  const filteredWallets = wallets.filter(
    (wallet) =>
      wallet.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      wallet.label?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      wallet.tag?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  const handleDeleteWallet = async () => {
    if (walletToDelete) {
      try {
        await deleteWalletMutation.mutateAsync(walletToDelete);
        toast.success("Wallet deleted successfully");
        setShowDeleteDialog(false);
        setWalletToDelete(null);
      } catch (error) {
        toast.error("Failed to delete wallet");
      }
    }
  };

  const handleBatchDelete = async () => {
    if (selectedWallets.length === 0) {
      toast.error("Please select wallets to delete");
      return;
    }

    try {
      await batchDeleteWalletsMutation.mutateAsync(selectedWallets);
      toast.success(`${selectedWallets.length} wallet(s) deleted successfully`);
      clearSelection();
    } catch (error) {
      toast.error("Failed to delete wallets");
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

  const handleSelectAll = () => {
    if (selectedWallets.length === filteredWallets.length) {
      clearSelection();
    } else {
      selectAll(filteredWallets.map((w) => w.address));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onAddWallet={() => setShowAddModal(true)} />

      <main className="container py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">All Wallets</h1>
            <p className="text-muted-foreground">
              Manage and monitor your TRON wallet addresses
            </p>
          </div>
        </div>

        {wallets.length === 0 && !isLoading ? (
          <EmptyState onAction={() => setShowAddModal(true)} />
        ) : (
          <>
            {/* Search and Actions */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by address, label, or tag..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {selectedWallets.length > 0 && (
                <div className="flex gap-2">
                  <Badge variant="secondary" className="px-3 py-2">
                    {selectedWallets.length} selected
                  </Badge>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleBatchDelete}
                    disabled={batchDeleteWalletsMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Selected
                  </Button>
                  <Button variant="outline" size="sm" onClick={clearSelection}>
                    Clear
                  </Button>
                </div>
              )}
            </div>

            {/* Wallets Table */}
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleSelectAll}
                        className="h-8 w-8"
                      >
                        {selectedWallets.length === filteredWallets.length &&
                        filteredWallets.length > 0 ? (
                          <CheckSquare className="h-4 w-4" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </Button>
                    </TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Label</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead className="text-right">Tokens</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="animate-pulse">Loading wallets...</div>
                      </TableCell>
                    </TableRow>
                  ) : filteredWallets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <p className="text-muted-foreground">
                          No wallets match your search
                        </p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredWallets.map((wallet) => (
                      <TableRow key={wallet.address}>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              toggleWalletSelection(wallet.address)
                            }
                            className="h-8 w-8"
                          >
                            {isWalletSelected(wallet.address) ? (
                              <CheckSquare className="h-4 w-4" />
                            ) : (
                              <Square className="h-4 w-4" />
                            )}
                          </Button>
                        </TableCell>
                        <TableCell>
                          <Link href={`/wallets/${wallet.address}`}>
                            <span className="font-mono text-sm hover:underline">
                              {formatAddress(wallet.address, 6)}
                            </span>
                          </Link>
                        </TableCell>
                        <TableCell>
                          {wallet.label || (
                            <span className="text-muted-foreground">-</span>
                          )}
                          {wallet.tag && typeof wallet.tag === "string" && (
                            <Badge variant="secondary" className="ml-2">
                              {wallet.tag}
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-medium">
                            {formatNumber(
                              wallet.trxBalance || wallet.balance || 0
                            )}{" "}
                            TRX
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          {wallet.tokens?.length ||
                            wallet.tokenCount ||
                            wallet.transactionCount ||
                            0}
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {formatRelativeTime(wallet.lastUpdated)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                handleRefreshWallet(wallet.address)
                              }
                              disabled={refreshingWallet === wallet.address}
                            >
                              <RefreshCw
                                className={`h-4 w-4 ${
                                  refreshingWallet === wallet.address
                                    ? "animate-spin"
                                    : ""
                                }`}
                              />
                            </Button>
                            <Link href={`/wallets/${wallet.address}`}>
                              <Button variant="ghost" size="icon">
                                <ExternalLink className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setWalletToDelete(wallet.address);
                                setShowDeleteDialog(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </main>

      {/* Add Wallet Modal */}
      <AddWalletModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
        onAdd={handleAddWallets}
      />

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
              onClick={() => {
                setShowDeleteDialog(false);
                setWalletToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteWallet}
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
