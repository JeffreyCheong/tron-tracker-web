"use client";

import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/lib/store";
import { Moon, Sun, Plus } from "lucide-react";
import Link from "next/link";

interface HeaderProps {
  onAddWallet?: () => void;
}

export function Header({ onAddWallet }: HeaderProps) {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-xl font-bold text-primary-foreground">
                Q
              </span>
            </div>
            <span className="text-xl font-bold">Qore Portfolio</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link
              href="/"
              className="transition-colors hover:text-foreground/80 text-foreground"
            >
              Dashboard
            </Link>
            <Link
              href="/wallets"
              className="transition-colors hover:text-foreground/80 text-foreground/60"
            >
              Wallets
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="mr-2"
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>

          {onAddWallet && (
            <Button onClick={onAddWallet}>
              <Plus className="h-4 w-4 mr-2" />
              Add Wallet
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
