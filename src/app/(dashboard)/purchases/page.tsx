"use client";

import { useState } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { SearchField } from "@/components/ui/search-field";
import { SummaryCard } from "@/components/ui/summary-card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RecordDeleteButton } from "@/components/ui/record-delete-button";
import { useToast } from "@/components/ui/toast";
import { useAppStore } from "@/lib/store/app-store";
import { NewPurchaseDialog } from "@/components/forms/new-purchase-dialog";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { Purchase } from "@/types";

export default function PurchasesPage() {
  const { state, stats, deletePurchase } = useAppStore();
  const toast = useToast();
  const purchases = state.purchases;
  const [search, setSearch] = useState("");
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Purchase | null>(null);

  const filtered = purchases.filter(
    (p) =>
      !search ||
      p.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.supplierName.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      key: "invoice",
      header: "Invoice",
      mobilePrimary: true,
      cell: (p: Purchase) => (
        <div>
          <p className="font-medium">{p.invoiceNumber}</p>
          <p className="text-xs text-zinc-500">{formatDateTime(p.createdAt)}</p>
        </div>
      ),
    },
    {
      key: "supplier",
      header: "Supplier",
      cell: (p: Purchase) => <span className="font-medium">{p.supplierName}</span>,
    },
    {
      key: "items",
      header: "Items",
      hideOnMobile: true,
      cell: (p: Purchase) => (
        <div className="space-y-1">
          {p.items.map((item, i) => (
            <p key={i} className="text-sm">
              {item.name} × {item.quantity}
              {item.imei && (
                <span className="ml-1 font-mono text-xs text-zinc-500">
                  ({item.imei})
                </span>
              )}
            </p>
          ))}
        </div>
      ),
    },
    {
      key: "total",
      header: "Total",
      cell: (p: Purchase) => (
        <span className="font-semibold">{formatCurrency(p.total)}</span>
      ),
    },
    {
      key: "payment",
      header: "Paid / Due",
      cell: (p: Purchase) => (
        <div className="text-sm">
          <p className="text-emerald-600">{formatCurrency(p.paidAmount)}</p>
          {p.dueAmount > 0 && (
            <p className="text-red-500">{formatCurrency(p.dueAmount)} due</p>
          )}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (p: Purchase) => (
        <Badge variant={p.paymentStatus === "PAID" ? "success" : "warning"}>
          {p.paymentStatus}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "",
      cell: (p: Purchase) => (
        <RecordDeleteButton
          label={`Delete ${p.invoiceNumber}`}
          onClick={() => setDeleteTarget(p)}
        />
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Purchases"
        description="Record supplier purchases, IMEI tracking, and payment status."
      >
        <Button variant="outline" size="sm" className="flex-1 tab:flex-none">
          <RotateCcw className="h-4 w-4" />
          Returns
        </Button>
        <Button size="sm" className="w-full tab:w-auto" onClick={() => setPurchaseOpen(true)}>
          <Plus className="h-4 w-4" />
          New Purchase
        </Button>
      </PageHeader>

      <div className="summary-grid">
        <SummaryCard title="Today's Purchases" value={formatCurrency(stats.todayPurchases)} />
        <SummaryCard
          title="Supplier Due"
          value={formatCurrency(stats.outstandingSupplierPayments)}
          valueClassName="text-red-500"
        />
        <SummaryCard title="Total Purchases" value={purchases.length} />
      </div>

      <SearchField
        value={search}
        onChange={setSearch}
        placeholder="Search invoice, supplier..."
      />

      <DataTable data={filtered} columns={columns} />
      <NewPurchaseDialog open={purchaseOpen} onOpenChange={setPurchaseOpen} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Purchase?"
        description={
          deleteTarget
            ? `${deleteTarget.invoiceNumber} — ${deleteTarget.supplierName}\n\nThis will reduce stock and reverse the payment. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deletePurchase(deleteTarget.id)) {
            toast.success(`Deleted ${deleteTarget.invoiceNumber}`);
            setDeleteTarget(null);
          } else {
            toast.error("Failed to delete purchase");
          }
        }}
      />
    </PageShell>
  );
}
