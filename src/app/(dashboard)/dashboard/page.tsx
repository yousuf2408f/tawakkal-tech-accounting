"use client";

import { motion } from "framer-motion";
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Wallet,
  CreditCard,
  Package,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { useBreakpoint } from "@/hooks/use-media-query";
import { useAppStore } from "@/lib/store/app-store";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import Link from "next/link";

export default function DashboardPage() {
  const { tier, isBelowLaptop } = useBreakpoint();
  const {
    stats: dashboardStats,
    monthlyChartData,
    topSellingPhones,
    recentTransactions,
    notifications,
  } = useAppStore();
  const unreadNotifications = notifications.filter((n) => !n.isRead);

  const chartHeight =
    tier === "mobile" ? 200 : tier === "tablet" ? 240 : tier === "laptop" ? 260 : 300;
  const barChartHeight = tier === "mobile" ? 180 : 220;
  const yAxisWidth = tier === "mobile" ? 64 : tier === "tablet" ? 88 : 120;

  return (
    <PageShell>
      <PageHeader
        title="Dashboard"
        description="Welcome back! Here's your business overview for today."
      />

      <div className="stats-grid">
        <StatCard
          title="Today's Sales"
          value={formatCurrency(dashboardStats.todaySales)}
          icon={ShoppingCart}
          delay={0}
        />
        <StatCard
          title="Today's Purchases"
          value={formatCurrency(dashboardStats.todayPurchases)}
          icon={Package}
          delay={0.05}
        />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(dashboardStats.totalRevenue)}
          icon={DollarSign}
          delay={0.1}
        />
        <StatCard
          title="Total Profit"
          value={formatCurrency(dashboardStats.totalProfit)}
          icon={TrendingUp}
          delay={0.15}
        />
      </div>

      <div className="stats-grid">
        <StatCard
          title="Customer Due"
          value={formatCurrency(dashboardStats.outstandingCustomerPayments)}
          icon={CreditCard}
          delay={0.2}
        />
        <StatCard
          title="Supplier Due"
          value={formatCurrency(dashboardStats.outstandingSupplierPayments)}
          icon={CreditCard}
          delay={0.25}
        />
        <StatCard
          title="Cash Balance"
          value={formatCurrency(dashboardStats.cashBalance)}
          icon={Wallet}
          delay={0.3}
        />
        <StatCard
          title="Bank Balance"
          value={formatCurrency(dashboardStats.bankBalance)}
          icon={Wallet}
          delay={0.35}
        />
      </div>

      <div className="content-grid-2-1">
        <Card glass className="interactive-card min-w-0">
          <CardHeader>
            <CardTitle>Monthly Sales & Profit</CardTitle>
          </CardHeader>
          <CardContent className="!px-2 tab:!px-4">
            <div style={{ height: chartHeight }} className="w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyChartData}
                  margin={{ left: isBelowLaptop ? -12 : 0, right: 4, top: 4 }}
                >
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#71717a", fontSize: isBelowLaptop ? 10 : 12 }}
                    interval={tier === "mobile" ? 1 : 0}
                  />
                  <YAxis
                    tick={{ fill: "#71717a", fontSize: isBelowLaptop ? 10 : 12 }}
                    width={isBelowLaptop ? 32 : 48}
                    tickFormatter={(v) =>
                      isBelowLaptop
                        ? `${(v / 1000000).toFixed(0)}M`
                        : `${(v / 1000000).toFixed(1)}M`
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(255,255,255,0.95)",
                      border: "1px solid #e4e4e7",
                      borderRadius: "12px",
                      fontSize: isBelowLaptop ? 12 : 14,
                    }}
                    formatter={(value) => formatCurrency(Number(value))}
                  />
                  {!isBelowLaptop && <Legend />}
                  <Area type="monotone" dataKey="sales" stroke="#10B981" fill="url(#salesGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="profit" stroke="#3B82F6" fill="url(#profitGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card glass className="interactive-card min-w-0">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle>Notifications</CardTitle>
            <Link href="/notifications" className="shrink-0 text-xs text-emerald-600 transition-colors hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {unreadNotifications.slice(0, 4).map((notif, i) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-2 rounded-xl p-2.5 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50 tab:gap-3 tab:p-3"
              >
                <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium tab:text-sm">{notif.title}</p>
                  <p className="line-clamp-2 text-[11px] text-zinc-500 tab:text-xs">{notif.message}</p>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="split-grid">
        <Card glass className="interactive-card min-w-0">
          <CardHeader className="flex flex-col gap-2 tab:flex-row tab:items-center tab:justify-between">
            <CardTitle>Inventory Overview</CardTitle>
            <Badge variant="warning" className="w-fit gap-1">
              <AlertTriangle className="h-3 w-3" />
              {dashboardStats.lowStockCount} Low Stock
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-500 tab:text-sm">Inventory Value</span>
                <span className="text-base font-bold tab:text-lg">
                  {formatCurrency(dashboardStats.inventoryValue)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500" />
              </div>
              <Link href="/inventory" className="inline-block text-xs text-emerald-600 transition-colors hover:underline tab:text-sm">
                View inventory →
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card glass className="interactive-card min-w-0">
          <CardHeader>
            <CardTitle>Top Selling Phones</CardTitle>
          </CardHeader>
          <CardContent className="!px-2 tab:!px-4">
            <div style={{ height: barChartHeight }} className="w-full min-w-0">
              {topSellingPhones.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topSellingPhones}
                    layout="vertical"
                    margin={{ left: 0, right: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" horizontal={false} />
                    <XAxis type="number" tick={{ fill: "#71717a", fontSize: isBelowLaptop ? 10 : 12 }} />
                    <YAxis
                      type="category"
                      dataKey="model"
                      width={yAxisWidth}
                      tick={{ fill: "#71717a", fontSize: isBelowLaptop ? 9 : 11 }}
                      tickFormatter={(v: string) =>
                        isBelowLaptop && v.length > 10 ? `${v.slice(0, 10)}…` : v
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(255,255,255,0.95)",
                        border: "1px solid #e4e4e7",
                        borderRadius: "12px",
                        fontSize: isBelowLaptop ? 12 : 14,
                      }}
                    />
                    <Bar dataKey="sold" fill="#10B981" radius={[0, 6, 6, 0]} barSize={isBelowLaptop ? 12 : 18} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                  No sales yet — record a sale to see top products
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card glass className="interactive-card">
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {recentTransactions.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 tab:flex-row tab:items-center tab:justify-between tab:gap-3"
              >
                <div className="flex min-w-0 items-center gap-2.5 tab:gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      tx.amount >= 0
                        ? "bg-emerald-500/10 text-emerald-600"
                        : "bg-red-500/10 text-red-500"
                    }`}
                  >
                    {tx.amount >= 0 ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium tab:text-sm">{tx.description}</p>
                    <p className="text-[11px] text-zinc-500 tab:text-xs">
                      {formatDateTime(tx.createdAt)}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 pl-11 text-sm font-semibold tab:pl-0 ${
                    tx.amount >= 0 ? "text-emerald-600" : "text-red-500"
                  }`}
                >
                  {tx.amount >= 0 ? "+" : ""}
                  {formatCurrency(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
