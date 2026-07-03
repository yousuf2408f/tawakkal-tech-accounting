"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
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
import { PAYMENT_METHODS, PHONE_BRANDS } from "@/lib/constants";
import type { PaymentMethod } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface PurchaseLine {
  mode: "new" | "restock";
  productId: string;
  brand: string;
  model: string;
  unitPrice: string;
  sellingPrice: string;
  quantity: string;
  imei: string;
}

interface NewPurchaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function emptyLine(): PurchaseLine {
  return {
    mode: "new",
    productId: "",
    brand: "Apple",
    model: "",
    unitPrice: "",
    sellingPrice: "",
    quantity: "1",
    imei: "",
  };
}

export function NewPurchaseDialog({ open, onOpenChange }: NewPurchaseDialogProps) {
  const { createPurchase, addSupplier, state } = useAppStore();
  const [supplierId, setSupplierId] = useState("");
  const [showNewSupplier, setShowNewSupplier] = useState(false);
  const [newSupplierName, setNewSupplierName] = useState("");
  const [newSupplierPhone, setNewSupplierPhone] = useState("");
  const [lines, setLines] = useState<PurchaseLine[]>([emptyLine()]);
  const [paidAmount, setPaidAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");

  const lineTotals = lines.map((line) => {
    const qty = parseInt(line.quantity, 10) || 0;
    const price = parseFloat(line.unitPrice) || 0;
    return qty * price;
  });
  const total = lineTotals.reduce((s, n) => s + n, 0);
  const isCredit = paymentMethod === "CREDIT";

  const updateLine = (index: number, patch: Partial<PurchaseLine>) => {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  };

  const setLineMode = (index: number, mode: "new" | "restock") => {
    setLines((prev) =>
      prev.map((line, i) =>
        i === index
          ? {
              ...emptyLine(),
              mode,
              productId: mode === "restock" ? line.productId : "",
              brand: line.brand,
            }
          : line
      )
    );
  };

  const onRestockSelect = (index: number, productId: string) => {
    const product = state.products.find((p) => p.id === productId);
    updateLine(index, {
      productId,
      brand: product?.brand ?? "",
      model: product?.model ?? "",
      unitPrice: product ? String(product.purchasePrice) : "",
      sellingPrice: product ? String(product.sellingPrice) : "",
    });
  };

  const addLine = () => setLines((prev) => [...prev, emptyLine()]);
  const removeLine = (index: number) => {
    setLines((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const resetForm = () => {
    setSupplierId("");
    setShowNewSupplier(false);
    setNewSupplierName("");
    setNewSupplierPhone("");
    setLines([emptyLine()]);
    setPaidAmount("");
    setPaymentMethod("CASH");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let activeSupplierId = supplierId;

    if (showNewSupplier) {
      if (!newSupplierName.trim() || !newSupplierPhone.trim()) return;
      const newId = addSupplier({
        name: newSupplierName.trim(),
        phone: newSupplierPhone.trim(),
      });
      if (!newId) return;
      activeSupplierId = newId;
    }

    if (!activeSupplierId) return;

    const validLines = lines.filter((l) =>
      l.mode === "restock" ? l.productId : l.model.trim() && l.unitPrice
    );
    if (validLines.length === 0) return;

    const paid = isCredit ? 0 : paidAmount ? parseFloat(paidAmount) : total;

    const ok = createPurchase({
      supplierId: activeSupplierId,
      items: validLines.map((l) => ({
        productId: l.mode === "restock" ? l.productId : undefined,
        name: `${l.brand} ${l.model}`.trim(),
        brand: l.brand,
        model: l.model.trim(),
        quantity: parseInt(l.quantity, 10) || 1,
        unitPrice: parseFloat(l.unitPrice) || 0,
        sellingPrice: parseFloat(l.sellingPrice) || undefined,
        imei: l.imei || undefined,
      })),
      paidAmount: paid,
      paymentMethod,
    });

    if (ok) {
      onOpenChange(false);
      resetForm();
    }
  };

  const handleQuickSupplier = () => {
    if (!newSupplierName.trim() || !newSupplierPhone.trim()) return;
    const id = addSupplier({ name: newSupplierName.trim(), phone: newSupplierPhone.trim() });
    if (id) {
      setSupplierId(id);
      setShowNewSupplier(false);
      setNewSupplierName("");
      setNewSupplierPhone("");
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (next && state.suppliers.length === 0) {
      setShowNewSupplier(true);
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Purchase</DialogTitle>
          <DialogDescription>Adds stock, updates supplier balance &amp; cash/bank.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-medium">Supplier</label>
              <button
                type="button"
                className="text-xs font-medium text-emerald-600 hover:underline"
                onClick={() => setShowNewSupplier((v) => !v)}
              >
                {showNewSupplier ? "Use existing" : "+ New supplier"}
              </button>
            </div>
            {showNewSupplier ? (
              <div className="space-y-2 rounded-xl border border-zinc-200 p-3 dark:border-zinc-700">
                <Input
                  value={newSupplierName}
                  onChange={(e) => setNewSupplierName(e.target.value)}
                  placeholder="Supplier name"
                  required
                />
                <Input
                  value={newSupplierPhone}
                  onChange={(e) => setNewSupplierPhone(e.target.value)}
                  placeholder="Phone"
                  required
                />
                <Button type="button" variant="outline" size="sm" className="w-full" onClick={handleQuickSupplier}>
                  Save Supplier
                </Button>
              </div>
            ) : (
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                required
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              >
                <option value="">Select supplier</option>
                {state.suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
            {!showNewSupplier && state.suppliers.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">Add a supplier first using &quot;+ New supplier&quot;.</p>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">Items</label>
              <Button type="button" variant="outline" size="sm" onClick={addLine}>
                <Plus className="h-3.5 w-3.5" />
                Add Item
              </Button>
            </div>

            {lines.map((line, index) => (
              <div key={index} className="space-y-2 rounded-xl border border-zinc-200 p-3 dark:border-zinc-700">
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={line.mode}
                    onChange={(e) => setLineMode(index, e.target.value as "new" | "restock")}
                    className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    <option value="new">New product</option>
                    <option value="restock">Restock existing</option>
                  </select>
                  {lines.length > 1 && (
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeLine(index)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  )}
                </div>

                {line.mode === "restock" ? (
                  <select
                    value={line.productId}
                    onChange={(e) => onRestockSelect(index, e.target.value)}
                    required
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    <option value="">Select product</option>
                    {state.products.filter((p) => !p.isDeleted).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.brand} {p.model} (Qty: {p.quantity})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={line.brand}
                      onChange={(e) => updateLine(index, { brand: e.target.value })}
                      className="h-10 rounded-xl border border-zinc-200 bg-white px-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    >
                      {PHONE_BRANDS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                    <Input
                      value={line.model}
                      onChange={(e) => updateLine(index, { model: e.target.value })}
                      placeholder="Model"
                      required
                    />
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <Input
                    type="number"
                    min="0"
                    value={line.unitPrice}
                    onChange={(e) => updateLine(index, { unitPrice: e.target.value })}
                    placeholder="Buy price"
                    required
                  />
                  <Input
                    type="number"
                    min="1"
                    value={line.quantity}
                    onChange={(e) => updateLine(index, { quantity: e.target.value })}
                    placeholder="Qty"
                    required
                  />
                  <Input
                    type="number"
                    min="0"
                    value={line.sellingPrice}
                    onChange={(e) => updateLine(index, { sellingPrice: e.target.value })}
                    placeholder="Sell price (optional)"
                  />
                </div>
                {line.mode === "new" && (
                  <Input
                    value={line.imei}
                    onChange={(e) => updateLine(index, { imei: e.target.value })}
                    placeholder="IMEI (optional)"
                  />
                )}
              </div>
            ))}
          </div>

          <p className="rounded-lg bg-zinc-100 px-3 py-2 text-sm font-semibold dark:bg-zinc-800">
            Total: {formatCurrency(total)}
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Paid</label>
              <Input
                type="number"
                min="0"
                value={isCredit ? "0" : paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                placeholder={String(total)}
                disabled={isCredit}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Payment</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              >
                {PAYMENT_METHODS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={!showNewSupplier && !supplierId && state.suppliers.length === 0}
          >
            Record Purchase
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
