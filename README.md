# Tawakkal Tech — Accounting & Inventory Management

A modern, responsive accounting and inventory management web application for **Tawakkal Tech**, a mobile phone buying, selling, and accessories business.

## Features

- **Dashboard** — KPIs, charts, notifications, recent transactions
- **Inventory** — IMEI tracking, conditions, bulk import/export, low stock alerts
- **Sales** — Invoices, partial payments, installments, PDF/WhatsApp/Email export
- **Purchases** — Supplier purchases, IMEI recording, payment tracking
- **Customers & Suppliers** — Profiles, ledgers, outstanding balances
- **Expenses** — Categorized expenses with daily/weekly/monthly/yearly reports
- **Accounting** — Double-entry: chart of accounts, P&L, balance sheet, trial balance
- **Cash & Bank** — Cash in/out, deposits, withdrawals, transfers
- **Warranty & Repairs** — Device warranty tracking and repair job management
- **Reports** — Export to PDF, Excel, CSV
- **Security** — Login, 2FA ready, audit logs, backup/restore
- **Dark/Light Mode** — Premium Apple-inspired UI with emerald green accent

## Tech Stack

- Next.js 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS 4
- Prisma ORM + PostgreSQL
- NextAuth.js v5
- TanStack React Query
- Framer Motion
- Recharts
- jsPDF + xlsx for exports

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database

### Installation

```bash
npm install
cp .env.example .env
# Edit .env with your database URL and auth secret
```

### Database Setup

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use any email/password on the login page for demo access.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── (dashboard)/     # Main app pages
│   ├── api/auth/        # NextAuth routes
│   └── login/           # Login page
├── components/
│   ├── dashboard/       # Dashboard widgets
│   ├── layout/          # Sidebar, header, search
│   └── ui/              # Reusable UI components
├── lib/
│   ├── auth.ts          # NextAuth config
│   ├── constants.ts     # App constants
│   ├── export.ts        # PDF/Excel/CSV export
│   ├── mock-data.ts     # Demo data (replace with API)
│   └── utils.ts         # Utilities
├── types/               # TypeScript types
prisma/
└── schema.prisma        # Database schema
```

## Brand

- **Company:** Tawakkal Tech
- **Colors:** Black, White, Emerald Green (#10B981)
- **Style:** Modern, minimal, Apple-inspired

## License

Private — Tawakkal Tech
