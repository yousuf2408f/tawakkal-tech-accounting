"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RecordDeleteButton } from "@/components/ui/record-delete-button";
import { useToast } from "@/components/ui/toast";
import { useBreakpoint } from "@/hooks/use-media-query";
import { useAppStore } from "@/lib/store/app-store";
import { AddExpenseDialog } from "@/components/forms/add-expense-dialog";
import { formatCurrency, formatDate } from "@/lib/utils";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import type { Expense } from "@/types";

const categoryLabels = Object.fromEntries(
  EXPENSE_CATEGORIES.map((c) => [c.value, c.label])
);

export default function ExpensesPage() {
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly" | "yearly">("monthly");
  const { state, deleteExpense } = useAppStore();
  const toast = useToast();
  const expenses = state.expenses;
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const { isBelowLaptop } = useBreakpoint();

  const expenseByCategory = EXPENSE_CATEGORIES.map((cat) => ({
    category: cat.label,
    amount: expenses
      .filter((e) => e.category === cat.value)
      .reduce((sum, e) => sum + e.amount, 0),
  })).filter((e) => e.amount > 0);

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const columns = [
    {
      key: "date",
      header: "Date",
      cell: (e: Expense) => (
        <span className="text-sm">{formatDate(e.date)}</span>
      ),
    },
    {
      key: "category",
      header: "Category",
      mobilePrimary: true,
      cell: (e: Expense) => (
        <Badge variant="secondary">{categoryLabels[e.category]}</Badge>
      ),
    },
    {
      key: "description",
      header: "Description",
      cell: (e: Expense) => <span className="text-sm">{e.description}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      cell: (e: Expense) => (
        <span className="font-semibold text-red-500">
          -{formatCurrency(e.amount)}
        </span>
      ),
    },
    {
      key: "method",
      header: "Payment",
      cell: (e: Expense) => (
        <Badge variant="outline">{e.paymentMethod}</Badge>
      ),
    },
    {
      key: "actions",
      header: "",
      cell: (e: Expense) => (
        <RecordDeleteButton
          label={`Delete expense ${e.description}`}
          onClick={() => setDeleteTarget(e)}
        />
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Expenses"
        description="Track and analyze business expenses across categories."
      >
        <Button size="sm" className="w-full tab:w-auto" onClick={() => setExpenseOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Expense
        </Button>
      </PageHeader>

      <div className="scrollbar-hide -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 tab:mx-0 tab:flex-wrap tab:overflow-visible tab:pb-0">
        {(["daily", "weekly", "monthly", "yearly"] as const).map((p) => (
          <Button
            key={p}
            variant={period === p ? "default" : "outline"}
            size="sm"
            onClick={() => setPeriod(p)}
            className="shrink-0 capitalize"
          >
            {p}
          </Button>
        ))}
      </div>

      <div className="split-grid">
        <Card glass className="interactive-card min-w-0">
          <CardHeader>
            <CardTitle>Expense by Category</CardTitle>
          </CardHeader>
          <CardContent className="!px-2 tab:!px-4">
            <div className="h-[200px] w-full min-w-0 tab:h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={expenseByCategory} margin={{ left: isBelowLaptop ? -8 : 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
                  <XAxis
                    dataKey="category"
                    tick={{ fill: "#71717a", fontSize: isBelowLaptop ? 9 : 11 }}
                    interval={0}
                    angle={isBelowLaptop ? -25 : 0}
                    textAnchor={isBelowLaptop ? "end" : "middle"}
                    height={isBelowLaptop ? 50 : 30}
                  />
                  <YAxis tick={{ fill: "#71717a", fontSize: isBelowLaptop ? 10 : 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="amount" fill="#EF4444" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card glass className="interactive-card min-w-0">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs text-zinc-500 tab:text-sm">Total ({period})</p>
              <p className="text-2xl font-bold text-red-500 tab:text-3xl">
                {formatCurrency(totalExpenses)}
              </p>
            </div>
            <div className="space-y-2">
              {expenseByCategory.map((e) => (
                <div key={e.category} className="flex justify-between gap-2 text-sm">
                  <span className="truncate text-zinc-500">{e.category}</span>
                  <span className="shrink-0 font-medium">{formatCurrency(e.amount)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <DataTable data={expenses} columns={columns} />
      <AddExpenseDialog open={expenseOpen} onOpenChange={setExpenseOpen} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Expense?"
        description={
          deleteTarget
            ? `${categoryLabels[deleteTarget.category]} — ${deleteTarget.description}\n\nThis will reverse the payment. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deleteExpense(deleteTarget.id)) {
            toast.success("Expense deleted");
            setDeleteTarget(null);
          } else {
            toast.error("Failed to delete expense");
          }
        }}
      />
    </PageShell>
  );
}
