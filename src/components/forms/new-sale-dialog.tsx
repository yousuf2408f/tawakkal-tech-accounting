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
import { PAYMENT_METHODS } from "@/lib/constants";
import type { PaymentMethod } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface SaleLine {
  productId: string;
  quantity: string;
  unitPrice: string;
}

interface NewSaleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialProductId?: string;
}

function emptyLine(): SaleLine {
  return { productId: "", quantity: "1", unitPrice: "" };
}

export function NewSaleDialog({ open, onOpenChange, initialProductId }: NewSaleDialogProps) {
  const { createSale, state } = useAppStore();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [lines, setLines] = useState<SaleLine[]>([emptyLine()]);
  const [discount, setDiscount] = useState("0");
  const [tax, setTax] = useState("0");
  const [paidAmount, setPaidAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");

  const inStock = state.products.filter((p) => p.quantity > 0 && !p.isDeleted);

  const lineTotals = lines.map((line) => {
    const product = state.products.find((p) => p.id === line.productId);
    const qty = parseInt(line.quantity, 10) || 0;
    const price = line.unitPrice
      ? parseFloat(line.unitPrice)
      : product?.sellingPrice ?? 0;
    return price * qty;
  });
  const subtotal = lineTotals.reduce((s, n) => s + n, 0);
  const total = Math.max(0, subtotal - (parseFloat(discount) || 0) + (parseFloat(tax) || 0));
  const isCredit = paymentMethod === "CREDIT";

  const updateLine = (index: number, patch: Partial<SaleLine>) => {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  };

  const addLine = () => setLines((prev) => [...prev, emptyLine()]);
  const removeLine = (index: number) => {
    setLines((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const resetForm = () => {
    setCustomerName("");
    setCustomerPhone("");
    setCustomerId("");
    setLines([emptyLine()]);
    setDiscount("0");
    setTax("0");
    setPaidAmount("");
    setPaymentMethod("CASH");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validLines = lines.filter((l) => l.productId);
    if (validLines.length === 0) return;

    const cust = state.customers.find((c) => c.id === customerId);
    const paid = isCredit ? 0 : paidAmount ? parseFloat(paidAmount) : total;

    const ok = createSale({
      customerId: customerId || undefined,
      customerName: cust?.name || customerName || "Walk-in Customer",
      customerPhone: cust?.phone || customerPhone || "0000000000",
      items: validLines.map((l) => ({
        productId: l.productId,
        quantity: parseInt(l.quantity, 10) || 1,
        unitPrice: parseFloat(l.unitPrice) || undefined,
      })),
      discount: parseFloat(discount) || 0,
      tax: parseFloat(tax) || 0,
      paidAmount: paid,
      paymentMethod,
    });

    if (ok) {
      onOpenChange(false);
      resetForm();
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setLines(
        initialProductId
          ? [{ productId: initialProductId, quantity: "1", unitPrice: "" }]
          : [emptyLine()],
      );
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Sale</DialogTitle>
          <DialogDescription>Creates invoice, reduces stock, updates cash/bank &amp; profit.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Customer (optional)</label>
            <select
              value={customerId}
              onChange={(e) => {
                setCustomerId(e.target.value);
                const c = state.customers.find((x) => x.id === e.target.value);
                if (c) {
                  setCustomerName(c.name);
                  setCustomerPhone(c.phone);
                }
              }}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="">Walk-in customer</option>
              {state.customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.phone}
                </option>
              ))}
            </select>
          </div>
          {!customerId && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Name</label>
                <Input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Walk-in Customer"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Phone</label>
                <Input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="03xx-xxxxxxx"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium">Products</label>
              <Button type="button" variant="outline" size="sm" onClick={addLine}>
                <Plus className="h-3.5 w-3.5" />
                Add Item
              </Button>
            </div>
            {lines.map((line, index) => {
              const product = state.products.find((p) => p.id === line.productId);
              return (
                <div key={index} className="space-y-2 rounded-xl border border-zinc-200 p-2 dark:border-zinc-700">
                  <div className="flex gap-2">
                    <select
                      value={line.productId}
                      onChange={(e) => {
                        const p = state.products.find((x) => x.id === e.target.value);
                        updateLine(index, {
                          productId: e.target.value,
                          unitPrice: p && p.sellingPrice > 0 ? String(p.sellingPrice) : "",
                        });
                      }}
                      required
                      className="h-10 min-w-0 flex-1 rounded-xl border border-zinc-200 bg-white px-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    >
                      <option value="">Select product</option>
                      {inStock.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.brand} {p.model} — Stock: {p.quantity}
                        </option>
                      ))}
                    </select>
                    <Input
                      type="number"
                      min="1"
                      max={product?.quantity}
                      value={line.quantity}
                      onChange={(e) => updateLine(index, { quantity: e.target.value })}
                      className="w-16"
                      required
                    />
                    {lines.length > 1 && (
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeLine(index)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={line.unitPrice}
                    onChange={(e) => updateLine(index, { unitPrice: e.target.value })}
                    placeholder={
                      product && product.sellingPrice > 0
                        ? `Sale price (default ${product.sellingPrice})`
                        : "Sale price (required)"
                    }
                    required={!product?.sellingPrice}
                  />
                </div>
              );
            })}
            {inStock.length === 0 && (
              <p className="text-xs text-amber-600">No stock available — add inventory or record a purchase first.</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Discount</label>
              <Input type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Tax</label>
              <Input type="number" min="0" value={tax} onChange={(e) => setTax(e.target.value)} />
            </div>
          </div>

          <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            Total: {formatCurrency(total)}
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Paid Amount</label>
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

          <Button type="submit" className="w-full" disabled={inStock.length === 0}>
            Create Invoice
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
