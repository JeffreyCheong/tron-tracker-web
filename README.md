# 💼 Qore Portfolio Tracker

A modern web dashboard for crypto investors to manage and monitor their TRON wallets.

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: TailwindCSS + Shadcn/UI
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Data Fetching**: React Query
- **State Management**: Zustand
- **Theme**: Dark/Light mode

## 📦 Installation

```bash
npm install
```

## 🏃 Running the Application

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

## 🔧 Configuration

1. Copy `.env.example` to `.env.local`
2. Update the `NEXT_PUBLIC_API_BASE_URL` to point to your Tron Wallet Tracker API v3

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
```

## 📂 Project Structure

```
/app                 # Next.js App Router pages
/components          # React components
/lib                 # Utilities, API client, stores
/hooks              # Custom React hooks
/types              # TypeScript types
```

## 🎯 Features

- ✅ Multi-wallet portfolio tracking
- ✅ Real-time balance and token monitoring
- ✅ Transaction history
- ✅ Smart auto-sync
- ✅ Batch operations
- ✅ Dark/Light theme
- ✅ Responsive design

## 📝 License

MIT
