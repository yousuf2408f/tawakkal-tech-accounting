"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store/app-store";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import {
  getProductHistory,
  getProductProfit,
  productDisplayName,
} from "@/lib/inventory-utils";
import type { Product } from "@/types";

interface ProductHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}

const typeColors: Record<string, "success" | "warning" | "info" | "default"> = {
  PURCHASE: "info",
  SALE: "success",
  ADJUSTMENT: "warning",
  RETURN: "default",
};

export function ProductHistoryDialog({ open, onOpenChange, product }: ProductHistoryDialogProps) {
  const { state } = useAppStore();
  if (!product) return null;

  const history = getProductHistory(state, product.id);
  const profit = getProductProfit(state, product);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Product History</DialogTitle>
          <DialogDescription>{productDisplayName(product)}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-3 tab:grid-cols-4">
          <div className="glass-surface rounded-xl p-3">
            <p className="text-xs text-zinc-500">Current Stock</p>
            <p className="text-lg font-bold">{product.quantity}</p>
          </div>
          <div className="glass-surface rounded-xl p-3">
            <p className="text-xs text-zinc-500">Profit</p>
            <p className="text-lg font-bold text-emerald-500">{formatCurrency(profit)}</p>
          </div>
          <div className="glass-surface rounded-xl p-3">
            <p className="text-xs text-zinc-500">Buy / Sell</p>
            <p className="text-sm font-medium">{formatCurrency(product.purchasePrice)} / {formatCurrency(product.sellingPrice)}</p>
          </div>
          <div className="glass-surface rounded-xl p-3">
            <p className="text-xs text-zinc-500">Last Updated</p>
            <p className="text-sm font-medium">{product.updatedAt ? formatDateTime(product.updatedAt) : "—"}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-zinc-400">Activity (newest first)</h3>
          {history.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-500">No history records yet</p>
          ) : (
            <div className="divide-y divide-zinc-800 rounded-xl border border-zinc-800">
              {history.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-3 p-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant={typeColors[entry.type] ?? "default"}>{entry.type}</Badge>
                      <span className="truncate text-sm font-medium">{entry.description}</span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">{formatDateTime(entry.date)}</p>
                  </div>
                  <div className="shrink-0 text-right text-sm">
                    <p className="font-medium">Qty: {entry.quantity}</p>
                    {entry.amount !== undefined && (
                      <p className="text-zinc-500">{formatCurrency(entry.amount)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
