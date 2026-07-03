"use client";

import { useState } from "react";
import { Plus, FileText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useAppStore } from "@/lib/store/app-store";
import { formatCurrency } from "@/lib/utils";
import { exportToCSV } from "@/lib/export";
import type { Account } from "@/types";

const tabs = [
  { id: "ledger", label: "General Ledger" },
  { id: "chart", label: "Chart of Accounts" },
  { id: "journal", label: "Journal Entries" },
  { id: "trial", label: "Trial Balance" },
  { id: "pnl", label: "Profit & Loss" },
  { id: "balance", label: "Balance Sheet" },
  { id: "cashflow", label: "Cash Flow" },
  { id: "tax", label: "Tax Reports" },
] as const;

const typeColors = {
  ASSET: "success",
  LIABILITY: "danger",
  EQUITY: "info",
  REVENUE: "success",
  EXPENSE: "warning",
} as const;

export default function AccountingPage() {
  const [activeTab, setActiveTab] = useState<string>("chart");
  const [infoOpen, setInfoOpen] = useState(false);
  const { chartOfAccounts } = useAppStore();

  const totalAssets = chartOfAccounts
    .filter((a) => a.type === "ASSET")
    .reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = chartOfAccounts
    .filter((a) => a.type === "LIABILITY")
    .reduce((s, a) => s + a.balance, 0);
  const totalRevenue = chartOfAccounts
    .filter((a) => a.type === "REVENUE")
    .reduce((s, a) => s + a.balance, 0);
  const totalExpenses = chartOfAccounts
    .filter((a) => a.type === "EXPENSE")
    .reduce((s, a) => s + a.balance, 0);

  const columns = [
    {
      key: "code",
      header: "Code",
      cell: (a: Account) => (
        <span className="font-mono text-sm">{a.code}</span>
      ),
    },
    {
      key: "name",
      header: "Account Name",
      mobilePrimary: true,
      cell: (a: Account) => <span className="font-medium">{a.name}</span>,
    },
    {
      key: "type",
      header: "Type",
      cell: (a: Account) => (
        <Badge variant={typeColors[a.type]}>{a.type}</Badge>
      ),
    },
    {
      key: "balance",
      header: "Balance",
      cell: (a: Account) => (
        <span className="font-semibold">{formatCurrency(a.balance)}</span>
      ),
    },
  ];

  const handleExport = () => {
    exportToCSV(
      chartOfAccounts.map((a) => ({
        code: a.code,
        name: a.name,
        type: a.type,
        balance: a.balance,
      })),
      `chart-of-accounts-${new Date().toISOString().slice(0, 10)}`
    );
  };

  return (
    <PageShell>
      <PageHeader
        title="Accounting"
        description="Double-entry accounting with ledger, reports, and reconciliation."
      >
        <Button variant="outline" size="sm" className="flex-1 tab:flex-none" onClick={handleExport}>
          <FileText className="h-4 w-4" />
          Export
        </Button>
        <Button size="sm" className="w-full tab:w-auto" onClick={() => setInfoOpen(true)}>
          <Plus className="h-4 w-4" />
          Journal Entry
        </Button>
      </PageHeader>

      <div className="scrollbar-hide -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 tab:mx-0 tab:flex-wrap tab:overflow-visible tab:pb-0">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab(tab.id)}
            className="shrink-0"
          >
            {tab.label}
          </Button>
        ))}
      </div>

      <div className="stats-grid">
        <Card glass className="interactive-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-zinc-500 tab:text-sm">
              Total Assets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-emerald-600 tab:text-2xl">
              {formatCurrency(totalAssets)}
            </p>
          </CardContent>
        </Card>
        <Card glass className="interactive-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-zinc-500 tab:text-sm">
              Total Liabilities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-red-500 tab:text-2xl">
              {formatCurrency(totalLiabilities)}
            </p>
          </CardContent>
        </Card>
        <Card glass className="interactive-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-zinc-500 tab:text-sm">
              Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold tab:text-2xl">{formatCurrency(totalRevenue)}</p>
          </CardContent>
        </Card>
        <Card glass className="interactive-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-zinc-500 tab:text-sm">
              Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-bold text-amber-600 tab:text-2xl">
              {formatCurrency(totalExpenses)}
            </p>
          </CardContent>
        </Card>
      </div>

      {activeTab === "chart" && (
        <DataTable data={chartOfAccounts} columns={columns} />
      )}

      {activeTab === "pnl" && (
        <Card glass>
          <CardHeader>
            <CardTitle>Profit & Loss Statement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between border-b border-zinc-200 pb-2 dark:border-zinc-800">
              <span>Total Revenue</span>
              <span className="font-semibold text-emerald-600">
                {formatCurrency(totalRevenue)}
              </span>
            </div>
            <div className="flex justify-between border-b border-zinc-200 pb-2 dark:border-zinc-800">
              <span>Total Expenses</span>
              <span className="font-semibold text-red-500">
                -{formatCurrency(totalExpenses)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Net Profit</span>
              <span className="text-emerald-600">
                {formatCurrency(totalRevenue - totalExpenses)}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === "balance" && (
        <Card glass>
          <CardHeader>
            <CardTitle>Balance Sheet</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <h3 className="mb-3 font-semibold text-emerald-600">Assets</h3>
                {chartOfAccounts
                  .filter((a) => a.type === "ASSET")
                  .map((a) => (
                    <div key={a.id} className="flex justify-between py-1.5 text-sm">
                      <span>{a.name}</span>
                      <span>{formatCurrency(a.balance)}</span>
                    </div>
                  ))}
                <div className="mt-2 flex justify-between border-t pt-2 font-bold">
                  <span>Total Assets</span>
                  <span>{formatCurrency(totalAssets)}</span>
                </div>
              </div>
              <div>
                <h3 className="mb-3 font-semibold text-red-500">
                  Liabilities & Equity
                </h3>
                {chartOfAccounts
                  .filter((a) => a.type === "LIABILITY" || a.type === "EQUITY")
                  .map((a) => (
                    <div key={a.id} className="flex justify-between py-1.5 text-sm">
                      <span>{a.name}</span>
                      <span>{formatCurrency(a.balance)}</span>
                    </div>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!["chart", "pnl", "balance"].includes(activeTab) && (
        <Card glass className="p-12 text-center">
          <p className="text-zinc-500">
            Record sales, purchases, expenses, and payments — balances update automatically in Chart of Accounts, P&amp;L, and Balance Sheet.
          </p>
        </Card>
      )}

      <Dialog open={infoOpen} onOpenChange={setInfoOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Automatic Journal Entries</DialogTitle>
            <DialogDescription>
              Every sale, purchase, expense, payment, and cash transfer creates the correct debit/credit entries behind the scenes. Use those modules to add transactions — no manual journal entry needed.
            </DialogDescription>
          </DialogHeader>
          <Button onClick={() => setInfoOpen(false)} className="w-full">
            Got it
          </Button>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
