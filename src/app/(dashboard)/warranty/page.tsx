"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { SearchField } from "@/components/ui/search-field";
import { SummaryCard } from "@/components/ui/summary-card";
import { useAppStore } from "@/lib/store/app-store";
import { formatDate } from "@/lib/utils";
import type { Warranty } from "@/types";

const statusVariant = {
  ACTIVE: "success" as const,
  EXPIRED: "danger" as const,
  CLAIMED: "info" as const,
  VOID: "secondary" as const,
};

export default function WarrantyPage() {
  const { state } = useAppStore();
  const warranties = state.warranties;
  const [search, setSearch] = useState("");
  const [now] = useState(() => Date.now());

  const filtered = warranties.filter(
    (w) =>
      !search ||
      w.customerName.toLowerCase().includes(search.toLowerCase()) ||
      w.imei.includes(search) ||
      w.device.toLowerCase().includes(search.toLowerCase())
  );

  const active = warranties.filter((w) => w.status === "ACTIVE").length;
  const expiring = warranties.filter((w) => {
    const days = Math.ceil(
      (new Date(w.expiryDate).getTime() - now) / (1000 * 60 * 60 * 24)
    );
    return days > 0 && days <= 30 && w.status === "ACTIVE";
  }).length;

  const columns = [
    {
      key: "device",
      header: "Device",
      mobilePrimary: true,
      cell: (w: Warranty) => (
        <div className="min-w-0">
          <p className="font-medium">{w.device}</p>
          <p className="break-all font-mono text-xs text-zinc-500">{w.imei}</p>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (w: Warranty) => (
        <span className="font-medium">{w.customerName}</span>
      ),
    },
    {
      key: "start",
      header: "Start Date",
      cell: (w: Warranty) => (
        <span className="text-sm">{formatDate(w.startDate)}</span>
      ),
    },
    {
      key: "expiry",
      header: "Expiry Date",
      cell: (w: Warranty) => (
        <span className="text-sm">{formatDate(w.expiryDate)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (w: Warranty) => (
        <Badge variant={statusVariant[w.status]}>{w.status}</Badge>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Warranty Management"
        description="Track device warranties, expiry dates, and claims."
      />

      <div className="summary-grid">
        <SummaryCard
          title="Active Warranties"
          value={active}
          valueClassName="text-emerald-600"
        />
        <SummaryCard
          title="Expiring Soon (30 days)"
          value={expiring}
          valueClassName="text-amber-600"
        />
        <SummaryCard title="Total Records" value={warranties.length} />
      </div>

      <SearchField
        value={search}
        onChange={setSearch}
        placeholder="Search IMEI, customer, device..."
      />

      <DataTable data={filtered} columns={columns} />
    </PageShell>
  );
}
