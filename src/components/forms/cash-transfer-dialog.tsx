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
import type { CashTransferInput } from "@/lib/store/types";

interface CashTransferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TYPES: { value: CashTransferInput["type"]; label: string }[] = [
  { value: "CASH_IN", label: "Cash In" },
  { value: "CASH_OUT", label: "Cash Out" },
  { value: "BANK_DEPOSIT", label: "Bank Deposit (from cash)" },
  { value: "BANK_WITHDRAWAL", label: "Bank Withdrawal (to cash)" },
];

export function CashTransferDialog({ open, onOpenChange }: CashTransferDialogProps) {
  const { cashTransfer } = useAppStore();
  const [type, setType] = useState<CashTransferInput["type"]>("CASH_IN");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = cashTransfer({
      type,
      amount: parseFloat(amount) || 0,
      description: description || TYPES.find((t) => t.value === type)?.label || "",
    });
    if (!ok) return;
    onOpenChange(false);
    setAmount("");
    setDescription("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cash / Bank Transaction</DialogTitle>
          <DialogDescription>Updates balances across accounts.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as CashTransferInput["type"])}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            >
              {TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Amount</label>
            <Input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Description</label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <Button type="submit" className="w-full">Record Transaction</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
