"use client";

import { useState } from "react";
import { Plus, Phone, Mail, MapPin, Wallet } from "lucide-react";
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
import { AddCustomerDialog } from "@/components/forms/add-customer-dialog";
import { RecordPaymentDialog } from "@/components/forms/record-payment-dialog";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Customer } from "@/types";

export default function CustomersPage() {
  const { state, deleteCustomer } = useAppStore();
  const toast = useToast();
  const customers = state.customers;
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentCustomer, setPaymentCustomer] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);

  const filtered = customers.filter(
    (c) =>
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.email?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      key: "name",
      header: "Customer",
      mobilePrimary: true,
      cell: (c: Customer) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-sm font-bold text-white">
            {c.name.charAt(0)}
          </div>
          <div>
            <p className="font-medium">{c.name}</p>
            {c.cnic && <p className="text-xs text-zinc-500">{c.cnic}</p>}
          </div>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      cell: (c: Customer) => (
        <div className="space-y-1 text-sm">
          <p className="flex items-center gap-1.5">
            <Phone className="h-3 w-3 text-zinc-400" />
            {c.phone}
          </p>
          {c.email && (
            <p className="flex items-center gap-1.5 text-zinc-500">
              <Mail className="h-3 w-3" />
              {c.email}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "address",
      header: "Address",
      hideOnMobile: true,
      cell: (c: Customer) =>
        c.address ? (
          <p className="flex items-center gap-1.5 text-sm text-zinc-500">
            <MapPin className="h-3 w-3 shrink-0" />
            {c.address}
          </p>
        ) : (
          "—"
        ),
    },
    {
      key: "purchases",
      header: "Total Purchases",
      cell: (c: Customer) => (
        <span className="font-semibold">{formatCurrency(c.totalPurchases)}</span>
      ),
    },
    {
      key: "balance",
      header: "Outstanding",
      cell: (c: Customer) =>
        c.outstandingBalance > 0 ? (
          <Badge variant="warning">{formatCurrency(c.outstandingBalance)}</Badge>
        ) : (
          <Badge variant="success">Clear</Badge>
        ),
    },
    {
      key: "since",
      header: "Customer Since",
      cell: (c: Customer) => (
        <span className="text-sm text-zinc-500">{formatDate(c.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      cell: (c: Customer) => (
        <div className="flex items-center justify-end gap-1">
          {c.outstandingBalance > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setPaymentCustomer(c);
                setPaymentOpen(true);
              }}
            >
              <Wallet className="h-3.5 w-3.5" />
              Collect
            </Button>
          )}
          <RecordDeleteButton
            label={`Delete ${c.name}`}
            onClick={() => setDeleteTarget(c)}
          />
        </div>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Customers"
        description="Manage customer profiles, ledgers, and purchase history."
      >
        <Button size="sm" className="w-full tab:w-auto" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add Customer
        </Button>
      </PageHeader>

      <SearchField
        value={search}
        onChange={setSearch}
        placeholder="Search name, phone, email..."
      />

      <DataTable data={filtered} columns={columns} />
      <AddCustomerDialog open={addOpen} onOpenChange={setAddOpen} />
      <RecordPaymentDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        type="customer"
        entityId={paymentCustomer?.id ?? null}
        entityName={paymentCustomer?.name}
        outstandingBalance={paymentCustomer?.outstandingBalance}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Customer?"
        description={
          deleteTarget
            ? `${deleteTarget.name} — ${deleteTarget.phone}\n\nCustomers with outstanding balance cannot be deleted. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deleteCustomer(deleteTarget.id)) {
            toast.success(`Deleted ${deleteTarget.name}`);
            setDeleteTarget(null);
          } else {
            toast.error("Failed to delete customer");
          }
        }}
      />
    </PageShell>
  );
}
