"use client";

import { useState } from "react";
import { Plus, ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { SummaryCard } from "@/components/ui/summary-card";
import { useAppStore } from "@/lib/store/app-store";
import { CashTransferDialog } from "@/components/forms/cash-transfer-dialog";
import { formatCurrency, formatDateTime } from "@/lib/utils";

type TxRow = {
  id: string;
  type: string;
  amount: number;
  description: string;
  balance: number;
  createdAt: string;
};

export default function CashBankPage() {
  const { state, stats } = useAppStore();
  const [view, setView] = useState<"cash" | "bank">("cash");
  const [txOpen, setTxOpen] = useState(false);

  const data: TxRow[] = view === "cash" ? state.cashTransactions : state.bankTransactions;

  const columns = [
    {
      key: "type",
      header: "Type",
      cell: (tx: TxRow) => {
        const isIn = tx.type.includes("IN") || tx.type === "BANK_DEPOSIT";
        return (
          <div className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                isIn
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-red-500/10 text-red-500"
              }`}
            >
              {tx.type === "TRANSFER" ? (
                <ArrowLeftRight className="h-4 w-4" />
              ) : isIn ? (
                <ArrowDownLeft className="h-4 w-4" />
              ) : (
                <ArrowUpRight className="h-4 w-4" />
              )}
            </div>
            <Badge variant="secondary">{tx.type.replace(/_/g, " ")}</Badge>
          </div>
        );
      },
    },
    {
      key: "description",
      header: "Description",
      mobilePrimary: true,
      cell: (tx: TxRow) => <span className="text-sm">{tx.description}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      cell: (tx: TxRow) => {
        const isIn = tx.type.includes("IN") || tx.type === "BANK_DEPOSIT";
        return (
          <span
            className={`font-semibold ${isIn ? "text-emerald-600" : "text-red-500"}`}
          >
            {isIn ? "+" : "-"}
            {formatCurrency(tx.amount)}
          </span>
        );
      },
    },
    {
      key: "balance",
      header: "Balance",
      cell: (tx: TxRow) => (
        <span className="font-medium">{formatCurrency(tx.balance)}</span>
      ),
    },
    {
      key: "date",
      header: "Date",
      cell: (tx: TxRow) => (
        <span className="text-sm text-zinc-500">
          {formatDateTime(tx.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Cash & Bank"
        description="Track cash flow, bank transactions, and daily closing balance."
      >
        <Button size="sm" className="w-full tab:w-auto" onClick={() => setTxOpen(true)}>
          <Plus className="h-4 w-4" />
          New Transaction
        </Button>
      </PageHeader>

      <div className="stats-grid">
        <SummaryCard
          title="Cash Balance"
          value={formatCurrency(stats.cashBalance)}
          valueClassName="text-emerald-600"
        />
        <SummaryCard
          title="Bank Balance"
          value={formatCurrency(stats.bankBalance)}
        />
        <SummaryCard
          title="Today Cash In"
          value={formatCurrency(
            state.cashTransactions
              .filter((t) => t.type === "CASH_IN" && new Date(t.createdAt).toDateString() === new Date().toDateString())
              .reduce((s, t) => s + t.amount, 0)
          )}
          valueClassName="text-emerald-600"
        />
        <SummaryCard
          title="Today Cash Out"
          value={formatCurrency(
            state.cashTransactions
              .filter((t) => t.type === "CASH_OUT" && new Date(t.createdAt).toDateString() === new Date().toDateString())
              .reduce((s, t) => s + t.amount, 0)
          )}
          valueClassName="text-red-500"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant={view === "cash" ? "default" : "outline"}
          size="sm"
          className="flex-1 tab:flex-none"
          onClick={() => setView("cash")}
        >
          Cash
        </Button>
        <Button
          variant={view === "bank" ? "default" : "outline"}
          size="sm"
          className="flex-1 tab:flex-none"
          onClick={() => setView("bank")}
        >
          Bank
        </Button>
      </div>

      <DataTable data={data} columns={columns} />
      <CashTransferDialog open={txOpen} onOpenChange={setTxOpen} />
    </PageShell>
  );
}
