"use client";

import { useState } from "react";
import {
  Plus,
  RotateCcw,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { SearchField } from "@/components/ui/search-field";
import { SummaryCard } from "@/components/ui/summary-card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { useAppStore } from "@/lib/store/app-store";
import { NewSaleDialog } from "@/components/forms/new-sale-dialog";
import { SaleActionsMenu } from "@/components/sales/sale-actions-menu";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { PAYMENT_METHODS } from "@/lib/constants";
import type { Sale } from "@/types";

const paymentLabels = Object.fromEntries(
  PAYMENT_METHODS.map((p) => [p.value, p.label])
);

const statusVariant = {
  PAID: "success" as const,
  PARTIAL: "warning" as const,
  UNPAID: "danger" as const,
  OVERDUE: "danger" as const,
};

export default function SalesPage() {
  const { state, stats, deleteSale } = useAppStore();
  const toast = useToast();
  const sales = state.sales;
  const [search, setSearch] = useState("");
  const [saleOpen, setSaleOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Sale | null>(null);

  const filtered = sales.filter(
    (s) =>
      !search ||
      s.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      s.customerName.toLowerCase().includes(search.toLowerCase()) ||
      s.customerPhone.includes(search)
  );

  const columns = [
    {
      key: "invoice",
      header: "Invoice",
      mobilePrimary: true,
      cell: (s: Sale) => (
        <div>
          <p className="font-medium">{s.invoiceNumber}</p>
          <p className="text-xs text-zinc-500">{formatDateTime(s.createdAt)}</p>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (s: Sale) => (
        <div className="min-w-0">
          <p className="font-medium">{s.customerName}</p>
          <p className="text-xs text-zinc-500">{s.customerPhone}</p>
        </div>
      ),
    },
    {
      key: "items",
      header: "Items",
      hideOnMobile: true,
      cell: (s: Sale) => (
        <span className="line-clamp-2 text-sm">
          {s.items.map((i) => i.name).join(", ")}
        </span>
      ),
    },
    {
      key: "total",
      header: "Total",
      cell: (s: Sale) => (
        <span className="font-semibold">{formatCurrency(s.total)}</span>
      ),
    },
    {
      key: "paid",
      header: "Paid / Due",
      cell: (s: Sale) => (
        <div className="text-sm">
          <p className="text-emerald-600">{formatCurrency(s.paidAmount)}</p>
          {s.dueAmount > 0 && (
            <p className="text-red-500">{formatCurrency(s.dueAmount)} due</p>
          )}
        </div>
      ),
    },
    {
      key: "payment",
      header: "Payment",
      cell: (s: Sale) => (
        <div className="flex flex-wrap justify-end gap-1 lap:justify-start">
          <Badge variant="secondary">{paymentLabels[s.paymentMethod]}</Badge>
          <Badge variant={statusVariant[s.paymentStatus]}>
            {s.paymentStatus}
          </Badge>
        </div>
      ),
    },
    {
      key: "actions",
      header: "",
      cell: (s: Sale) => (
        <SaleActionsMenu
          sale={s}
          onDelete={(sale) => setDeleteTarget(sale)}
        />
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Sales"
        description="Create invoices, manage payments, and track customer sales."
      >
        <Button variant="outline" size="sm" className="flex-1 tab:flex-none">
          <RotateCcw className="h-4 w-4" />
          Returns
        </Button>
        <Button size="sm" className="w-full tab:w-auto" onClick={() => setSaleOpen(true)}>
          <Plus className="h-4 w-4" />
          New Sale
        </Button>
      </PageHeader>

      <div className="summary-grid">
        <SummaryCard title="Today's Sales" value={formatCurrency(stats.todaySales)} />
        <SummaryCard
          title="Pending Payments"
          value={formatCurrency(state.sales.reduce((s, x) => s + x.dueAmount, 0))}
          valueClassName="text-amber-600"
        />
        <SummaryCard title="Total Invoices" value={sales.length} />
      </div>

      <SearchField
        value={search}
        onChange={setSearch}
        placeholder="Search invoice, customer..."
      />

      <DataTable data={filtered} columns={columns} />
      <NewSaleDialog open={saleOpen} onOpenChange={setSaleOpen} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Sale?"
        description={
          deleteTarget
            ? `${deleteTarget.invoiceNumber} — ${deleteTarget.customerName}\n\nThis will restore stock and reverse the payment. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deleteSale(deleteTarget.id)) {
            toast.success(`Deleted ${deleteTarget.invoiceNumber}`);
            setDeleteTarget(null);
          } else {
            toast.error("Failed to delete sale");
          }
        }}
      />
    </PageShell>
  );
}
