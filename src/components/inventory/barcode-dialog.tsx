"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Printer, QrCode } from "lucide-react";
import type { Product } from "@/types";
import { productDisplayName } from "@/lib/inventory-utils";
import {
  downloadBarcodeImage,
  printBarcodeLabel,
  printQRLabel,
} from "@/lib/barcode-utils";
import { useToast } from "@/components/ui/toast";

interface BarcodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}

export function BarcodeDialog({ open, onOpenChange, product }: BarcodeDialogProps) {
  const toast = useToast();
  if (!product) return null;

  const handlePrint = async (type: "barcode" | "qr") => {
    if (!product.barcode) {
      toast.error("No barcode available");
      return;
    }
    try {
      if (type === "barcode") await printBarcodeLabel(product, true);
      else await printQRLabel(product);
      toast.success("Print dialog opened");
    } catch {
      toast.error("Failed to generate print label");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Barcode & QR</DialogTitle>
          <DialogDescription>{productDisplayName(product)}</DialogDescription>
        </DialogHeader>

        <div className="glass-surface rounded-xl p-6 text-center">
          <p className="font-mono text-2xl font-bold tracking-wider">{product.barcode || "N/A"}</p>
          <p className="mt-2 text-sm text-zinc-500">{product.imei && `IMEI: ${product.imei}`}</p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <Button onClick={() => handlePrint("barcode")}>
            <Printer className="h-4 w-4" />
            Print Barcode
          </Button>
          <Button variant="outline" onClick={() => handlePrint("qr")}>
            <QrCode className="h-4 w-4" />
            Print QR
          </Button>
          <Button variant="outline" onClick={() => downloadBarcodeImage(product)}>
            <Download className="h-4 w-4" />
            Download Barcode
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
