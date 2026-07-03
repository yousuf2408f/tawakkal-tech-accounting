"use client";

import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { exportToCSV, exportToExcel, exportToPDF } from "@/lib/export";
import { useAppStore } from "@/lib/store/app-store";

const reports = [
  {
    id: "sales",
    title: "Sales Report",
    description: "Detailed sales transactions with customer and payment info",
    category: "Sales",
  },
  {
    id: "purchases",
    title: "Purchase Report",
    description: "Supplier purchases with IMEI and payment status",
    category: "Purchases",
  },
  {
    id: "profit",
    title: "Profit Report",
    description: "Revenue, costs, and profit margins analysis",
    category: "Financial",
  },
  {
    id: "expenses",
    title: "Expense Report",
    description: "Categorized business expenses over time",
    category: "Financial",
  },
  {
    id: "inventory",
    title: "Inventory Report",
    description: "Current stock levels, values, and conditions",
    category: "Inventory",
  },
  {
    id: "tax",
    title: "Tax Report",
    description: "GST/VAT calculations and tax summaries",
    category: "Financial",
  },
  {
    id: "customer-ledger",
    title: "Customer Ledger",
    description: "Customer account balances and transaction history",
    category: "Ledger",
  },
  {
    id: "supplier-ledger",
    title: "Supplier Ledger",
    description: "Supplier payment history and outstanding balances",
    category: "Ledger",
  },
  {
    id: "cashflow",
    title: "Cash Flow Report",
    description: "Cash inflows and outflows over time",
    category: "Financial",
  },
  {
    id: "best-selling",
    title: "Best Selling Models",
    description: "Top performing phone models by units and revenue",
    category: "Sales",
  },
  {
    id: "dead-stock",
    title: "Dead Stock Report",
    description: "Slow-moving and unsold inventory items",
    category: "Inventory",
  },
];

export default function ReportsPage() {
  const { state } = useAppStore();
  const handleExport = (reportId: string, format: "pdf" | "excel" | "csv") => {
    let data: Record<string, unknown>[] = [];
    let title = "Report";

    switch (reportId) {
      case "sales":
        data = state.sales.map((s) => ({
          Invoice: s.invoiceNumber,
          Customer: s.customerName,
          Total: s.total,
          Paid: s.paidAmount,
          Due: s.dueAmount,
          Status: s.paymentStatus,
        }));
        title = "Sales Report";
        break;
      case "inventory":
        data = state.products.map((p) => ({
          Brand: p.brand,
          Model: p.model,
          IMEI: p.imei,
          Qty: p.quantity,
          "Buy Price": p.purchasePrice,
          "Sell Price": p.sellingPrice,
        }));
        title = "Inventory Report";
        break;
      case "expenses":
        data = state.expenses.map((e) => ({
          Category: e.category,
          Description: e.description,
          Amount: e.amount,
          Date: e.date,
        }));
        title = "Expense Report";
        break;
      case "customer-ledger":
        data = state.customers.map((c) => ({
          Name: c.name,
          Phone: c.phone,
          "Total Purchases": c.totalPurchases,
          Outstanding: c.outstandingBalance,
        }));
        title = "Customer Ledger";
        break;
      default:
        data = [{ Message: "Report data will be available with database connection" }];
        title = reports.find((r) => r.id === reportId)?.title || "Report";
    }

    if (format === "csv") exportToCSV(data, title);
    else if (format === "excel") exportToExcel(data, title);
    else exportToPDF(data, title);
  };

  return (
    <PageShell>
      <PageHeader
        title="Reports"
        description="Generate and export professional business reports."
      />

      <div className="reports-grid">
        {reports.map((report) => (
          <Card key={report.id} glass className="interactive-card group">
            <CardHeader>
              <div className="flex flex-col gap-2 tab:flex-row tab:items-start tab:justify-between">
                <div className="min-w-0">
                  <CardTitle className="text-sm tab:text-base">{report.title}</CardTitle>
                  <CardDescription className="mt-1 line-clamp-2">
                    {report.description}
                  </CardDescription>
                </div>
                <span className="w-fit shrink-0 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:bg-zinc-800">
                  {report.category}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2 tab:flex-row">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleExport(report.id, "pdf")}
                >
                  <FileText className="h-3.5 w-3.5" />
                  PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleExport(report.id, "excel")}
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  Excel
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleExport(report.id, "csv")}
                >
                  <Download className="h-3.5 w-3.5" />
                  CSV
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
