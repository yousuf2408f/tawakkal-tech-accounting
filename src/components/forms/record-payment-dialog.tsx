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
import { PAYMENT_METHODS } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import type { PaymentMethod } from "@/types";

interface RecordPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: "customer" | "supplier";
  entityId: string | null;
  entityName?: string;
  outstandingBalance?: number;
}

export function RecordPaymentDialog({
  open,
  onOpenChange,
  type,
  entityId,
  entityName,
  outstandingBalance = 0,
}: RecordPaymentDialogProps) {
  const { recordCustomerPayment, recordSupplierPayment } = useAppStore();
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setAmount(outstandingBalance > 0 ? String(outstandingBalance) : "");
      setPaymentMethod("CASH");
    }
    onOpenChange(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entityId) return;
    const value = parseFloat(amount) || 0;
    if (value <= 0) return;

    const ok =
      type === "customer"
        ? recordCustomerPayment(entityId, value, paymentMethod)
        : recordSupplierPayment(entityId, value, paymentMethod);
    if (!ok) return;
    onOpenChange(false);
    setAmount("");
  };

  const title = type === "customer" ? "Record Customer Payment" : "Record Supplier Payment";
  const description =
    type === "customer"
      ? "Increases cash/bank and reduces customer outstanding balance."
      : "Decreases cash/bank and reduces supplier outstanding balance.";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {entityName && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {entityName} — outstanding:{" "}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {formatCurrency(outstandingBalance)}
            </span>
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Amount</label>
            <Input
              type="number"
              min="0"
              max={outstandingBalance > 0 ? outstandingBalance : undefined}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Payment Method</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {PAYMENT_METHODS.filter((p) => p.value !== "CREDIT").map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" className="w-full" disabled={outstandingBalance <= 0}>
            Save Payment
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
