"use client";

import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface SyncStatusProps {
  status: "ok" | "syncing" | "error";
  message?: string;
}

export function SyncStatus({ status, message }: SyncStatusProps) {
  const variants = {
    ok: {
      variant: "success" as const,
      icon: CheckCircle2,
      label: "Synced",
    },
    syncing: {
      variant: "default" as const,
      icon: Loader2,
      label: "Syncing...",
    },
    error: {
      variant: "destructive" as const,
      icon: AlertCircle,
      label: "Error",
    },
  };

  const config = variants[status];
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className="gap-1">
      <Icon
        className={`h-3 w-3 ${status === "syncing" ? "animate-spin" : ""}`}
      />
      {message || config.label}
    </Badge>
  );
}
