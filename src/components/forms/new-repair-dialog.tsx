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

interface NewRepairDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewRepairDialog({ open, onOpenChange }: NewRepairDialogProps) {
  const { addRepair } = useAppStore();
  const [customerName, setCustomerName] = useState("");
  const [device, setDevice] = useState("");
  const [imei, setImei] = useState("");
  const [issue, setIssue] = useState("");
  const [technician, setTechnician] = useState("");
  const [repairCost, setRepairCost] = useState("");
  const [partsUsed, setPartsUsed] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = addRepair({
      customerName,
      device,
      imei: imei || undefined,
      issue,
      technician: technician || undefined,
      repairCost: parseFloat(repairCost) || 0,
      partsUsed: partsUsed
        ? partsUsed.split(",").map((p) => p.trim()).filter(Boolean)
        : [],
    });
    if (!ok) return;
    onOpenChange(false);
    setCustomerName("");
    setDevice("");
    setImei("");
    setIssue("");
    setTechnician("");
    setRepairCost("");
    setPartsUsed("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Repair Job</DialogTitle>
          <DialogDescription>
            Repair fee collected in cash increases your cash balance.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Customer Name</label>
            <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Device</label>
            <Input value={device} onChange={(e) => setDevice(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">IMEI (optional)</label>
            <Input value={imei} onChange={(e) => setImei(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Issue</label>
            <Input value={issue} onChange={(e) => setIssue(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Technician (optional)</label>
            <Input value={technician} onChange={(e) => setTechnician(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Repair Cost (cash collected)</label>
            <Input type="number" min="0" value={repairCost} onChange={(e) => setRepairCost(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Parts Used (comma-separated)</label>
            <Input value={partsUsed} onChange={(e) => setPartsUsed(e.target.value)} placeholder="Screen, Battery" />
          </div>
          <Button type="submit" className="w-full">Create Repair Job</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
