"use client";

import { useState } from "react";
import { Plus, Building2, Wallet } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/search-field";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RecordDeleteButton } from "@/components/ui/record-delete-button";
import { useToast } from "@/components/ui/toast";
import { useAppStore } from "@/lib/store/app-store";
import { AddSupplierDialog } from "@/components/forms/add-supplier-dialog";
import { RecordPaymentDialog } from "@/components/forms/record-payment-dialog";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Supplier } from "@/types";

export default function SuppliersPage() {
  const { state, deleteSupplier } = useAppStore();
  const toast = useToast();
  const suppliers = state.suppliers;
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentSupplier, setPaymentSupplier] = useState<Supplier | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);

  const filtered = suppliers.filter(
    (s) =>
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.phone.includes(search)
  );

  const columns = [
    {
      key: "name",
      header: "Supplier",
      mobilePrimary: true,
      cell: (s: Supplier) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
            <Building2 className="h-5 w-5 text-zinc-500" />
          </div>
          <div>
            <p className="font-medium">{s.name}</p>
            {s.contactPerson && (
              <p className="text-xs text-zinc-500">{s.contactPerson}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      cell: (s: Supplier) => (
        <div className="text-sm">
          <p>{s.phone}</p>
          {s.email && <p className="text-zinc-500">{s.email}</p>}
        </div>
      ),
    },
    {
      key: "address",
      header: "Address",
      hideOnMobile: true,
      cell: (s: Supplier) => (
        <span className="text-sm text-zinc-500">{s.address || "—"}</span>
      ),
    },
    {
      key: "balance",
      header: "Outstanding",
      cell: (s: Supplier) =>
        s.outstandingBalance > 0 ? (
          <Badge variant="danger">{formatCurrency(s.outstandingBalance)}</Badge>
        ) : (
          <Badge variant="success">Clear</Badge>
        ),
    },
    {
      key: "since",
      header: "Since",
      cell: (s: Supplier) => (
        <span className="text-sm text-zinc-500">{formatDate(s.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      cell: (s: Supplier) => (
        <div className="flex items-center justify-end gap-1">
          {s.outstandingBalance > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setPaymentSupplier(s);
                setPaymentOpen(true);
              }}
            >
              <Wallet className="h-3.5 w-3.5" />
              Pay
            </Button>
          )}
          <RecordDeleteButton
            label={`Delete ${s.name}`}
            onClick={() => setDeleteTarget(s)}
          />
        </div>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Suppliers"
        description="Manage supplier contacts, purchase history, and payments."
      >
        <Button size="sm" className="w-full tab:w-auto" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Supplier
        </Button>
      </PageHeader>

      <SearchField
        value={search}
        onChange={setSearch}
        placeholder="Search supplier..."
      />

      <DataTable data={filtered} columns={columns} />
      <AddSupplierDialog open={addOpen} onOpenChange={setAddOpen} />
      <RecordPaymentDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        type="supplier"
        entityId={paymentSupplier?.id ?? null}
        entityName={paymentSupplier?.name}
        outstandingBalance={paymentSupplier?.outstandingBalance}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Supplier?"
        description={
          deleteTarget
            ? `${deleteTarget.name} — ${deleteTarget.phone}\n\nSuppliers with outstanding balance cannot be deleted. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deleteSupplier(deleteTarget.id)) {
            toast.success(`Deleted ${deleteTarget.name}`);
            setDeleteTarget(null);
          } else {
            toast.error("Failed to delete supplier");
          }
        }}
      />
    </PageShell>
  );
}
