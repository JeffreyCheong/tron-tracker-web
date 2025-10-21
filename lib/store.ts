import { create } from "zustand"

interface ThemeState {
  theme: "light" | "dark"
  setTheme: (theme: "light" | "dark") => void
  toggleTheme: () => void
}

// Simple theme store without persistence for SSR compatibility
export const useThemeStore = create<ThemeState>((set) => ({
  theme: "dark",
  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
}))

interface UIState {
  selectedWallets: string[]
  toggleWalletSelection: (address: string) => void
  clearSelection: () => void
  selectAll: (addresses: string[]) => void
  isWalletSelected: (address: string) => boolean
}

export const useUIStore = create<UIState>((set, get) => ({
  selectedWallets: [],
  toggleWalletSelection: (address) =>
    set((state) => ({
      selectedWallets: state.selectedWallets.includes(address)
        ? state.selectedWallets.filter((a) => a !== address)
        : [...state.selectedWallets, address],
    })),
  clearSelection: () => set({ selectedWallets: [] }),
  selectAll: (addresses) => set({ selectedWallets: addresses }),
  isWalletSelected: (address) => get().selectedWallets.includes(address),
}))

