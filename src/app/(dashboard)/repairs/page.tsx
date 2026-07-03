"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { SearchField } from "@/components/ui/search-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RecordDeleteButton } from "@/components/ui/record-delete-button";
import { useToast } from "@/components/ui/toast";
import { useAppStore } from "@/lib/store/app-store";
import { NewRepairDialog } from "@/components/forms/new-repair-dialog";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Repair } from "@/types";

const statusVariant = {
  PENDING: "warning" as const,
  IN_PROGRESS: "info" as const,
  COMPLETED: "success" as const,
  DELIVERED: "success" as const,
  CANCELLED: "danger" as const,
};

export default function RepairsPage() {
  const { state, deleteRepair } = useAppStore();
  const toast = useToast();
  const repairs = state.repairs;
  const [search, setSearch] = useState("");
  const [repairOpen, setRepairOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Repair | null>(null);

  const filtered = repairs.filter(
    (r) =>
      !search ||
      r.customerName.toLowerCase().includes(search.toLowerCase()) ||
      r.device.toLowerCase().includes(search.toLowerCase()) ||
      r.imei?.includes(search)
  );

  const columns = [
    {
      key: "device",
      header: "Device",
      mobilePrimary: true,
      cell: (r: Repair) => (
        <div className="min-w-0">
          <p className="font-medium">{r.device}</p>
          {r.imei && (
            <p className="break-all font-mono text-xs text-zinc-500">{r.imei}</p>
          )}
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (r: Repair) => (
        <span className="font-medium">{r.customerName}</span>
      ),
    },
    {
      key: "issue",
      header: "Issue",
      cell: (r: Repair) => <span className="text-sm">{r.issue}</span>,
    },
    {
      key: "technician",
      header: "Technician",
      hideOnMobile: true,
      cell: (r: Repair) => (
        <span className="text-sm text-zinc-500">{r.technician || "—"}</span>
      ),
    },
    {
      key: "cost",
      header: "Cost",
      cell: (r: Repair) => (
        <span className="font-semibold">{formatCurrency(r.repairCost)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (r: Repair) => (
        <Badge variant={statusVariant[r.status]}>
          {r.status.replace(/_/g, " ")}
        </Badge>
      ),
    },
    {
      key: "delivery",
      header: "Delivery",
      hideOnMobile: true,
      cell: (r: Repair) => (
        <span className="text-sm text-zinc-500">
          {r.deliveryDate ? formatDate(r.deliveryDate) : "—"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      cell: (r: Repair) => (
        <RecordDeleteButton
          label={`Delete repair for ${r.customerName}`}
          onClick={() => setDeleteTarget(r)}
        />
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Repairs"
        description="Manage repair jobs, technicians, and delivery tracking."
      >
        <Button size="sm" className="w-full tab:w-auto" onClick={() => setRepairOpen(true)}>
          <Plus className="h-4 w-4" />
          New Repair Job
        </Button>
      </PageHeader>

      <SearchField
        value={search}
        onChange={setSearch}
        placeholder="Search customer, device, IMEI..."
      />

      <DataTable data={filtered} columns={columns} />
      <NewRepairDialog open={repairOpen} onOpenChange={setRepairOpen} />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Repair?"
        description={
          deleteTarget
            ? `${deleteTarget.device} — ${deleteTarget.customerName}\n\nThis will reverse any recorded payment. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deleteRepair(deleteTarget.id)) {
            toast.success("Repair deleted");
            setDeleteTarget(null);
          } else {
            toast.error("Failed to delete repair");
          }
        }}
      />
    </PageShell>
  );
}
