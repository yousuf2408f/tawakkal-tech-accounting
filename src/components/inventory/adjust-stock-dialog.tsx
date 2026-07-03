"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useAppStore } from "@/lib/store/app-store";
import { useToast } from "@/components/ui/toast";
import type { Product, StockAdjustmentReason } from "@/types";
import { productDisplayName } from "@/lib/inventory-utils";

const REASONS: { value: StockAdjustmentReason; label: string }[] = [
  { value: "PURCHASE", label: "Purchase" },
  { value: "DAMAGE", label: "Damage" },
  { value: "LOST", label: "Lost" },
  { value: "RETURNED", label: "Returned" },
  { value: "MANUAL_ADJUSTMENT", label: "Manual Adjustment" },
];

interface AdjustStockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}

export function AdjustStockDialog({ open, onOpenChange, product }: AdjustStockDialogProps) {
  const { adjustStock } = useAppStore();
  const toast = useToast();
  const [type, setType] = useState<"INCREASE" | "DECREASE">("INCREASE");
  const [quantity, setQuantity] = useState("1");
  const [reason, setReason] = useState<StockAdjustmentReason>("MANUAL_ADJUSTMENT");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    const qty = parseInt(quantity, 10);
    if (!qty || qty <= 0) {
      toast.error("Quantity must be greater than 0");
      return;
    }

    const ok = adjustStock({
      productId: product.id,
      type,
      quantity: qty,
      reason,
      notes: notes.trim() || undefined,
    });

    if (!ok) {
      toast.error("Failed to adjust stock");
      return;
    }

    toast.success(`Stock ${type === "INCREASE" ? "increased" : "decreased"} successfully`);
    onOpenChange(false);
    setQuantity("1");
    setNotes("");
  };

  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Adjust Stock</DialogTitle>
          <DialogDescription>{productDisplayName(product)} — Current: {product.quantity} units</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={type === "INCREASE" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setType("INCREASE")}
            >
              Increase Stock
            </Button>
            <Button
              type="button"
              variant={type === "DECREASE" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setType("DECREASE")}
            >
              Decrease Stock
            </Button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">Reason</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as StockAdjustmentReason)}
              className="h-10 w-full rounded-xl border border-zinc-700 bg-zinc-900/80 px-3 text-sm"
            >
              {REASONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">Quantity</label>
            <Input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">Notes (optional)</label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <Button type="submit" className="w-full">Save Adjustment</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
