"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";

interface AddWalletModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (addresses: string[], labels?: string[]) => Promise<void>;
}

export function AddWalletModal({
  open,
  onOpenChange,
  onAdd,
}: AddWalletModalProps) {
  const [loading, setLoading] = useState(false);
  const [singleAddress, setSingleAddress] = useState("");
  const [singleLabel, setSingleLabel] = useState("");
  const [batchAddresses, setBatchAddresses] = useState("");

  const handleSingleAdd = async () => {
    if (!singleAddress.trim()) {
      toast.error("Please enter a wallet address");
      return;
    }

    setLoading(true);
    try {
      await onAdd(
        [singleAddress.trim()],
        singleLabel ? [singleLabel] : undefined
      );
      setSingleAddress("");
      setSingleLabel("");
      onOpenChange(false);
      toast.success("Wallet added successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add wallet"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBatchAdd = async () => {
    const addresses = batchAddresses
      .split("\n")
      .map((addr) => addr.trim())
      .filter((addr) => addr.length > 0);

    if (addresses.length === 0) {
      toast.error("Please enter at least one wallet address");
      return;
    }

    setLoading(true);
    try {
      await onAdd(addresses);
      setBatchAddresses("");
      onOpenChange(false);
      toast.success(`${addresses.length} wallet(s) added successfully`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add wallets"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Add Wallet</DialogTitle>
          <DialogDescription>
            Add one or multiple TRON wallet addresses to track
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="single" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="single">Single Wallet</TabsTrigger>
            <TabsTrigger value="batch">Batch Add</TabsTrigger>
          </TabsList>

          <TabsContent value="single" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="address">Wallet Address</Label>
              <Input
                id="address"
                placeholder="T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb"
                value={singleAddress}
                onChange={(e) => setSingleAddress(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="label">Label (Optional)</Label>
              <Input
                id="label"
                placeholder="My Main Wallet"
                value={singleLabel}
                onChange={(e) => setSingleLabel(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleSingleAdd} disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Wallet
              </Button>
            </DialogFooter>
          </TabsContent>

          <TabsContent value="batch" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="addresses">Wallet Addresses (One per line)</Label>
              <Textarea
                id="addresses"
                placeholder="T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb&#10;TXYZoPmzphJhF5PeGzKVe4sFZ6cG8ZvvJz"
                value={batchAddresses}
                onChange={(e) => setBatchAddresses(e.target.value)}
                rows={8}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleBatchAdd} disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Wallets
              </Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
