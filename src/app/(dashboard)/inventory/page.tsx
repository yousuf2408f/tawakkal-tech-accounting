"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import {
  Plus,
  Download,
  Upload,
  ChevronDown,
  Package,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SearchField } from "@/components/ui/search-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { useAppStore } from "@/lib/store/app-store";
import { ProductFormDialog } from "@/components/forms/product-form-dialog";
import { NewSaleDialog } from "@/components/forms/new-sale-dialog";
import { ProductActionsMenu } from "@/components/inventory/product-actions-menu";
import { AdjustStockDialog } from "@/components/inventory/adjust-stock-dialog";
import { ProductHistoryDialog } from "@/components/inventory/product-history-dialog";
import { BarcodeDialog } from "@/components/inventory/barcode-dialog";
import { InventoryStatsCards } from "@/components/inventory/inventory-stats";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { exportToCSV, exportToExcel } from "@/lib/export";
import { printProductLabels } from "@/lib/barcode-utils";
import { formatCurrency } from "@/lib/utils";
import { PHONE_BRANDS, PRODUCT_CONDITIONS } from "@/lib/constants";
import {
  filterProducts,
  getInventoryStats,
  productDisplayName,
  productHasHistory,
  type ViewTab,
  type SortOption,
  type StockFilter,
} from "@/lib/inventory-utils";
import {
  mapSessionRole,
  canAddProduct,
  canBulkActions,
} from "@/lib/permissions";
import type { Product } from "@/types";

const conditionLabels = Object.fromEntries(
  PRODUCT_CONDITIONS.map((c) => [c.value, c.label])
);

const selectClass =
  "h-10 min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-900/50 px-3 text-sm text-zinc-100 tab:min-w-[140px] tab:flex-none";

export default function InventoryPage() {
  const { data: session } = useSession();
  const role = mapSessionRole(session?.user?.role);
  const toast = useToast();
  const {
    state,
    archiveProduct,
    restoreProduct,
    permanentDeleteProduct,
    duplicateProduct,
    bulkArchive,
    bulkRestore,
    bulkDelete,
    bulkUpdateSupplier,
    bulkUpdatePrices,
  } = useAppStore();

  const [search, setSearch] = useState("");
  const [viewTab, setViewTab] = useState<ViewTab>("active");
  const [filterBrand, setFilterBrand] = useState("all");
  const [filterSupplier, setFilterSupplier] = useState("all");
  const [filterCondition, setFilterCondition] = useState("all");
  const [filterStorage, setFilterStorage] = useState("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [sort, setSort] = useState<SortOption>("newest");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const [formOpen, setFormOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [saleOpen, setSaleOpen] = useState(false);
  const [sellProductId, setSellProductId] = useState<string | undefined>();
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);
  const [historyProduct, setHistoryProduct] = useState<Product | null>(null);
  const [barcodeProduct, setBarcodeProduct] = useState<Product | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    label: string;
    variant: "default" | "destructive";
    onConfirm: () => void;
  } | null>(null);

  const [bulkSupplierOpen, setBulkSupplierOpen] = useState(false);
  const [bulkPriceOpen, setBulkPriceOpen] = useState(false);
  const [bulkSupplier, setBulkSupplier] = useState("");
  const [bulkPurchasePrice, setBulkPurchasePrice] = useState("");
  const [bulkSellingPrice, setBulkSellingPrice] = useState("");

  const suppliers = useMemo(
    () => [...new Set(state.products.map((p) => p.supplier).filter(Boolean))] as string[],
    [state.products]
  );

  const storages = useMemo(
    () => [...new Set(state.products.map((p) => p.storage).filter(Boolean))] as string[],
    [state.products]
  );

  const filtered = useMemo(
    () =>
      filterProducts(state.products, {
        search,
        brand: filterBrand,
        supplier: filterSupplier,
        condition: filterCondition,
        storage: filterStorage,
        stockFilter,
        viewTab,
        sort,
      }),
    [state.products, search, filterBrand, filterSupplier, filterCondition, filterStorage, stockFilter, viewTab, sort]
  );

  const stats = useMemo(() => getInventoryStats(state.products), [state.products]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((p) => p.id)));
    }
  };

  const showConfirm = (opts: typeof confirmAction) => {
    setConfirmAction(opts);
    setConfirmOpen(true);
  };

  const handlers = {
      onSell: (p: Product) => {
        setSellProductId(p.id);
        setSaleOpen(true);
      },
      onEdit: (p: Product) => {
        setEditProduct(p);
        setFormOpen(true);
      },
      onAdjustStock: (p: Product) => setAdjustProduct(p),
      onViewHistory: (p: Product) => setHistoryProduct(p),
      onPrintBarcode: (p: Product) => setBarcodeProduct(p),
      onDuplicate: (p: Product) => {
        const ok = duplicateProduct(p.id);
        if (ok) toast.success("Product duplicated");
        else toast.error("Failed to duplicate product");
      },
      onArchive: (p: Product) => {
        showConfirm({
          title: "Archive Product?",
          description: `${productDisplayName(p)}\n\nArchived products cannot be sold but can be restored later.`,
          label: "Archive",
          variant: "destructive",
          onConfirm: () => {
            if (archiveProduct(p.id)) toast.success("Product archived");
            else toast.error("Failed to archive product");
            setConfirmOpen(false);
          },
        });
      },
      onRestore: (p: Product) => {
        showConfirm({
          title: "Restore this product?",
          description: productDisplayName(p),
          label: "Restore",
          variant: "default",
          onConfirm: () => {
            if (restoreProduct(p.id)) toast.success("Product restored");
            else toast.error("Failed to restore product");
            setConfirmOpen(false);
          },
        });
      },
      onDelete: (p: Product) => {
        const hasHistory = productHasHistory(state, p);
        showConfirm({
          title: "Delete Product?",
          description: `${productDisplayName(p)}\n\n${
            hasHistory
              ? "This product has sales or purchase history and will be archived instead of permanently deleted."
              : "Deleting this product will archive it. Use permanent delete from the Archived tab if needed."
          }`,
          label: "Delete",
          variant: "destructive",
          onConfirm: () => {
            if (archiveProduct(p.id)) toast.success("Product deleted");
            else toast.error("Failed to delete product");
            setConfirmOpen(false);
          },
        });
      },
      onPermanentDelete: (p: Product) => {
        if (productHasHistory(state, p)) {
          toast.error("Cannot permanently delete — product has transaction history");
          return;
        }
        showConfirm({
          title: "Permanently Delete?",
          description: `${productDisplayName(p)}\n\nThis action cannot be undone.`,
          label: "Delete Permanently",
          variant: "destructive",
          onConfirm: () => {
            if (permanentDeleteProduct(p.id)) toast.success("Product permanently deleted");
            else toast.error("Failed to delete product");
            setConfirmOpen(false);
          },
        });
      },
  };

  const exportData = (products: Product[]) =>
    products.map((p) => ({
      Brand: p.brand,
      Model: p.model,
      Variant: p.variant || "",
      Color: p.color || "",
      Storage: p.storage || "",
      IMEI: p.imei || "",
      Barcode: p.barcode || "",
      Condition: conditionLabels[p.condition],
      Qty: p.quantity,
      Buy: p.purchasePrice,
      Sell: p.sellingPrice,
      Supplier: p.supplier || "",
      Status: p.isDeleted ? "Archived" : "Active",
    }));

  const handleBulkAction = (action: string) => {
    const ids = Array.from(selected);
    if (!ids.length) {
      toast.error("Select at least one product");
      return;
    }

    switch (action) {
      case "delete":
        if (bulkDelete(ids)) {
          toast.success(`Archived ${ids.length} products`);
          setSelected(new Set());
        }
        break;
      case "archive":
        if (bulkArchive(ids)) {
          toast.success(`Archived ${ids.length} products`);
          setSelected(new Set());
        }
        break;
      case "restore":
        if (bulkRestore(ids)) {
          toast.success(`Restored ${ids.length} products`);
          setSelected(new Set());
        }
        break;
      case "export":
        exportToExcel(exportData(state.products.filter((p) => ids.includes(p.id))), "Inventory-Export");
        toast.success("Exported to Excel");
        break;
      case "labels":
        printProductLabels(state.products.filter((p) => ids.includes(p.id)));
        toast.success("Print labels opened");
        break;
      case "supplier":
        setBulkSupplierOpen(true);
        break;
      case "prices":
        setBulkPriceOpen(true);
        break;
    }
  };

  return (
    <PageShell>
      <PageHeader
        title="Inventory"
        description="Professional inventory management with stock tracking, history, and barcode support."
      >
        <Button variant="outline" size="sm" className="flex-1 tab:flex-none" disabled title="Coming soon">
          <Upload className="h-4 w-4" />
          <span className="hidden tab:inline">Import</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1 tab:flex-none"
          onClick={() => {
            exportToCSV(exportData(filtered), "Inventory");
            toast.success("Exported to CSV");
          }}
        >
          <Download className="h-4 w-4" />
          <span className="hidden tab:inline">Export</span>
        </Button>
        {canAddProduct(role) && (
          <Button
            size="sm"
            className="w-full tab:w-auto"
            onClick={() => {
              setEditProduct(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        )}
      </PageHeader>

      <InventoryStatsCards stats={stats} />

      {/* View tabs */}
      <div className="flex gap-1 rounded-xl border border-zinc-800 bg-zinc-900/50 p-1">
        {(["all", "active", "archived"] as ViewTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setViewTab(tab);
              setSelected(new Set());
            }}
            className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              viewTab === tab
                ? "bg-emerald-500/20 text-emerald-400 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {tab === "all" ? "All Products" : tab === "active" ? "Active" : "Archived"}
          </button>
        ))}
      </div>

      {/* Search & filters */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-3"
      >
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search brand, model, IMEI, barcode, supplier, color..."
          className="w-full"
        />
        <div className="flex flex-wrap gap-2">
          <select value={filterBrand} onChange={(e) => setFilterBrand(e.target.value)} className={selectClass}>
            <option value="all">All Brands</option>
            {PHONE_BRANDS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          <select value={filterSupplier} onChange={(e) => setFilterSupplier(e.target.value)} className={selectClass}>
            <option value="all">All Suppliers</option>
            {suppliers.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={filterCondition} onChange={(e) => setFilterCondition(e.target.value)} className={selectClass}>
            <option value="all">All Conditions</option>
            {PRODUCT_CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <select value={filterStorage} onChange={(e) => setFilterStorage(e.target.value)} className={selectClass}>
            <option value="all">All Storage</option>
            {storages.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value as StockFilter)} className={selectClass}>
            <option value="all">All Stock</option>
            <option value="in_stock">In Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortOption)} className={selectClass}>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="price_high">Highest Price</option>
            <option value="price_low">Lowest Price</option>
          </select>
        </div>
      </motion.div>

      {/* Bulk actions */}
      {canBulkActions(role) && selected.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-3"
        >
          <span className="text-sm font-medium text-emerald-400">{selected.size} selected</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline">
                Bulk Actions
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleBulkAction("delete")}>Delete</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleBulkAction("archive")}>Archive</DropdownMenuItem>
              {viewTab === "archived" && (
                <DropdownMenuItem onClick={() => handleBulkAction("restore")}>Restore</DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => handleBulkAction("export")}>Export Excel</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleBulkAction("labels")}>Print Labels</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleBulkAction("supplier")}>Update Supplier</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleBulkAction("prices")}>Update Prices</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
            Clear
          </Button>
        </motion.div>
      )}

      {/* Product table */}
      <div className="glass-surface overflow-hidden rounded-xl tab:rounded-2xl">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto h-12 w-12 text-zinc-600" />
            <p className="mt-4 text-sm text-zinc-500">No products found</p>
          </div>
        ) : (
          <div className="table-scroll-wrap">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-zinc-800 text-left text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  {canBulkActions(role) && (
                    <th className="p-3 w-10">
                      <input
                        type="checkbox"
                        checked={selected.size === filtered.length && filtered.length > 0}
                        onChange={toggleSelectAll}
                        className="rounded border-zinc-600"
                      />
                    </th>
                  )}
                  <th className="p-3">Product</th>
                  <th className="p-3">IMEI / Barcode</th>
                  <th className="p-3">Condition</th>
                  <th className="p-3">Buy / Sell</th>
                  <th className="p-3">Qty</th>
                  <th className="p-3">Supplier</th>
                  <th className="p-3 w-12"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    className={`border-b border-zinc-800/50 transition-colors hover:bg-zinc-800/30 ${
                      p.isDeleted ? "opacity-60" : ""
                    }`}
                  >
                    {canBulkActions(role) && (
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selected.has(p.id)}
                          onChange={() => toggleSelect(p.id)}
                          className="rounded border-zinc-600"
                        />
                      </td>
                    )}
                    <td className="p-3">
                      <div className="min-w-0">
                        <div className="font-medium">
                          {p.brand} {p.model}
                          {p.isDeleted && (
                            <Badge variant="warning" className="ml-2 text-[10px]">Archived</Badge>
                          )}
                        </div>
                        <p className="text-xs text-zinc-500">
                          {[p.variant, p.storage, p.color].filter(Boolean).join(" • ")}
                        </p>
                      </div>
                    </td>
                    <td className="p-3 font-mono text-xs">
                      <p className="break-all">{p.imei || "—"}</p>
                      <p className="text-zinc-500">{p.barcode}</p>
                    </td>
                    <td className="p-3">
                      <Badge
                        variant={
                          p.condition === "BRAND_NEW" ? "success" : p.condition === "USED" ? "warning" : "info"
                        }
                      >
                        {conditionLabels[p.condition]}
                      </Badge>
                    </td>
                    <td className="p-3 text-sm">
                      <p className="text-zinc-500">{formatCurrency(p.purchasePrice)}</p>
                      <p className="font-medium text-emerald-500">{formatCurrency(p.sellingPrice)}</p>
                    </td>
                    <td className="p-3">
                      <span
                        className={
                          p.quantity <= p.lowStockThreshold
                            ? "font-bold text-amber-500"
                            : "font-medium"
                        }
                      >
                        {p.quantity}
                      </span>
                    </td>
                    <td className="p-3 text-sm text-zinc-500">{p.supplier || "—"}</td>
                    <td className="p-3">
                      <ProductActionsMenu product={p} role={role} handlers={handlers} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-zinc-500">
        Showing {filtered.length} of {state.products.length} products
      </p>

      {/* Dialogs */}
      <ProductFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditProduct(null);
        }}
        product={editProduct}
        mode={editProduct ? "edit" : "add"}
      />
      <NewSaleDialog open={saleOpen} onOpenChange={setSaleOpen} initialProductId={sellProductId} />
      <AdjustStockDialog
        open={!!adjustProduct}
        onOpenChange={(open) => !open && setAdjustProduct(null)}
        product={adjustProduct}
      />
      <ProductHistoryDialog
        open={!!historyProduct}
        onOpenChange={(open) => !open && setHistoryProduct(null)}
        product={historyProduct}
      />
      <BarcodeDialog
        open={!!barcodeProduct}
        onOpenChange={(open) => !open && setBarcodeProduct(null)}
        product={barcodeProduct}
      />

      {confirmAction && (
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title={confirmAction.title}
          description={confirmAction.description}
          confirmLabel={confirmAction.label}
          variant={confirmAction.variant}
          onConfirm={confirmAction.onConfirm}
        />
      )}

      {/* Bulk supplier dialog */}
      {bulkSupplierOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-zinc-700 bg-zinc-900 p-5 shadow-xl">
            <h3 className="mb-4 font-semibold">Update Supplier</h3>
            <Input
              value={bulkSupplier}
              onChange={(e) => setBulkSupplier(e.target.value)}
              placeholder="Supplier name"
              className="mb-4"
            />
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setBulkSupplierOpen(false)}>Cancel</Button>
              <Button
                className="flex-1"
                onClick={() => {
                  if (!bulkSupplier.trim()) {
                    toast.error("Enter a supplier name");
                    return;
                  }
                  const ids = Array.from(selected);
                  if (bulkUpdateSupplier(ids, bulkSupplier.trim())) {
                    toast.success("Supplier updated");
                    setSelected(new Set());
                    setBulkSupplier("");
                  }
                  setBulkSupplierOpen(false);
                }}
              >
                Update
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk prices dialog */}
      {bulkPriceOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-zinc-700 bg-zinc-900 p-5 shadow-xl">
            <h3 className="mb-4 font-semibold">Update Prices</h3>
            <div className="space-y-3">
              <Input
                type="number"
                value={bulkPurchasePrice}
                onChange={(e) => setBulkPurchasePrice(e.target.value)}
                placeholder="Purchase price (optional)"
              />
              <Input
                type="number"
                value={bulkSellingPrice}
                onChange={(e) => setBulkSellingPrice(e.target.value)}
                placeholder="Selling price (optional)"
              />
            </div>
            <div className="mt-4 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setBulkPriceOpen(false)}>Cancel</Button>
              <Button
                className="flex-1"
                onClick={() => {
                  const ids = Array.from(selected);
                  const pp = bulkPurchasePrice ? parseFloat(bulkPurchasePrice) : undefined;
                  const sp = bulkSellingPrice ? parseFloat(bulkSellingPrice) : undefined;
                  if (!pp && !sp) {
                    toast.error("Enter at least one price");
                    return;
                  }
                  if (bulkUpdatePrices(ids, pp, sp)) {
                    toast.success("Prices updated");
                    setSelected(new Set());
                    setBulkPurchasePrice("");
                    setBulkSellingPrice("");
                  }
                  setBulkPriceOpen(false);
                }}
              >
                Update
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
