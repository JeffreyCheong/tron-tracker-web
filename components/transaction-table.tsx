"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Transaction } from "@/types";
import { formatAddress, formatNumber, formatDate } from "@/lib/utils";
import {
  ExternalLink,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { useState } from "react";

interface TransactionTableProps {
  transactions: Transaction[];
  walletAddress?: string;
  pagination?: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
    page: number;
    totalPages: number;
  };
  onPageChange?: (page: number) => void;
  isLoading?: boolean;
}

export function TransactionTable({
  transactions,
  walletAddress,
  pagination,
  onPageChange,
  isLoading = false,
}: TransactionTableProps) {
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const safeTransactions = Array.isArray(transactions) ? transactions : [];

  if (safeTransactions.length === 0 && !isLoading) {
    return (
      <div className="flex items-center justify-center h-[200px] border rounded-lg">
        <p className="text-muted-foreground">No transactions found</p>
      </div>
    );
  }

  const getTransactionType = (tx: Transaction) => {
    if (!walletAddress) return tx.type || "transfer";
    return tx.from.toLowerCase() === walletAddress.toLowerCase()
      ? "sent"
      : "received";
  };

  const getTransactionStandard = (tx: Transaction) => {
    // v3 API provides asset.type for token standard (TRC10, TRC20, TRX, etc.)
    if (tx.asset && typeof tx.asset === "object" && tx.asset.type) {
      return tx.asset.type;
    }
    // Fallback to method or type
    if (tx.method) {
      return tx.method;
    }
    return tx.type || "Transfer";
  };

  const getTransactionAsset = (tx: Transaction): string => {
    // v3 API provides asset as an object with symbol property
    if (tx.asset && typeof tx.asset === "object" && tx.asset.symbol) {
      return tx.asset.symbol;
    }
    // Fallback for older format or if asset is a string
    if (typeof tx.asset === "string") {
      return tx.asset;
    }
    return tx.tokenSymbol || "TRX";
  };

  const getTypeIcon = (type: string) => {
    return type === "sent" ? (
      <ArrowUpRight className="h-4 w-4 text-red-500" />
    ) : (
      <ArrowDownLeft className="h-4 w-4 text-green-500" />
    );
  };

  const getTypeVariant = (type: string): "default" | "secondary" => {
    return type === "sent" ? "secondary" : "default";
  };

  return (
    <div className="space-y-4">
      {/* Pagination Info */}
      {pagination && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing {pagination.offset + 1} -{" "}
            {Math.min(pagination.offset + pagination.limit, pagination.total)}{" "}
            of {pagination.total.toLocaleString()} transactions
          </div>
          <div className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </div>
        </div>
      )}

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Token Standard</TableHead>
              <TableHead>From</TableHead>
              <TableHead>To</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  <div className="flex items-center justify-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Loading transactions...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              safeTransactions.map((tx) => {
                // v3 API provides direction field, use it if available
                const txType = tx.direction || getTransactionType(tx);
                const txStandard = getTransactionStandard(tx);
                const txAsset = getTransactionAsset(tx);
                const txHash = tx.txHash || tx.hash || "";

                // Handle amount conversion (already converted in API client, but fallback if needed)
                let amount = tx.amount || 0;
                if (!tx.amount && tx.value) {
                  amount =
                    typeof tx.value === "string"
                      ? parseFloat(tx.value) / 1000000 // Convert from sun to TRX
                      : tx.value / 1000000;
                }

                return (
                  <TableRow key={txHash}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getTypeIcon(txType)}
                        <span className="capitalize">{txType}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{txStandard}</span>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-sm">
                        {formatAddress(tx.from)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-sm">
                        {formatAddress(tx.to)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {formatNumber(amount)} {txAsset}
                        </p>
                        {tx.description && (
                          <p className="text-xs text-muted-foreground">
                            {tx.description}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(
                          typeof tx.timestamp === "number"
                            ? new Date(tx.timestamp).toISOString()
                            : tx.timestamp
                        )}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          (tx.status || "success") === "success"
                            ? "success"
                            : "destructive"
                        }
                      >
                        {tx.status || "success"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          window.open(
                            `https://tronscan.org/#/transaction/${txHash}`,
                            "_blank"
                          );
                        }}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {pagination && onPageChange && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(pagination.page - 1)}
            disabled={pagination.page === 1 || isLoading}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          <div className="flex items-center gap-2">
            {/* Show page numbers */}
            {Array.from(
              { length: Math.min(5, pagination.totalPages) },
              (_, i) => {
                let pageNum;
                if (pagination.totalPages <= 5) {
                  pageNum = i + 1;
                } else if (pagination.page <= 3) {
                  pageNum = i + 1;
                } else if (pagination.page >= pagination.totalPages - 2) {
                  pageNum = pagination.totalPages - 4 + i;
                } else {
                  pageNum = pagination.page - 2 + i;
                }

                return (
                  <Button
                    key={pageNum}
                    variant={
                      pagination.page === pageNum ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => onPageChange(pageNum)}
                    disabled={isLoading}
                    className="w-10"
                  >
                    {pageNum}
                  </Button>
                );
              }
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(pagination.page + 1)}
            disabled={!pagination.hasMore || isLoading}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      )}
    </div>
  );
}
