"use client";

import { useEffect, useState } from "react";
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
import { PHONE_BRANDS, PRODUCT_CONDITIONS } from "@/lib/constants";
import type { Product, ProductCondition } from "@/types";

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
  mode?: "add" | "edit";
}

const selectClass =
  "h-10 w-full rounded-xl border border-zinc-700 bg-zinc-900/80 px-3 text-sm text-zinc-100 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500/50";

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  mode = "add",
}: ProductFormDialogProps) {
  const { addProduct, updateProduct, state } = useAppStore();
  const toast = useToast();
  const isEdit = mode === "edit" && product;

  const [brand, setBrand] = useState("Apple");
  const [model, setModel] = useState("");
  const [variant, setVariant] = useState("");
  const [color, setColor] = useState("");
  const [storage, setStorage] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [condition, setCondition] = useState<ProductCondition>("BRAND_NEW");
  const [imei, setImei] = useState("");
  const [barcode, setBarcode] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [warranty, setWarranty] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    /* eslint-disable react-hooks/set-state-in-effect -- reset form when dialog opens */
    if (isEdit && product) {
      setBrand(product.brand);
      setModel(product.model);
      setVariant(product.variant || "");
      setColor(product.color || "");
      setStorage(product.storage || "");
      setPurchasePrice(String(product.purchasePrice));
      setSellingPrice(String(product.sellingPrice));
      setQuantity(String(product.quantity));
      setCondition(product.condition);
      setImei(product.imei || "");
      setBarcode(product.barcode || "");
      setSupplierId(
        state.suppliers.find((s) => s.name === product.supplier)?.id || ""
      );
      setPurchaseDate(product.purchaseDate || "");
      setWarranty(product.warranty || "");
      setNotes(product.notes || "");
    } else if (!isEdit) {
      setBrand("Apple");
      setModel("");
      setVariant("");
      setColor("");
      setStorage("");
      setPurchasePrice("");
      setSellingPrice("");
      setQuantity("1");
      setCondition("BRAND_NEW");
      setImei("");
      setBarcode("");
      setSupplierId("");
      setPurchaseDate(new Date().toISOString().split("T")[0]);
      setWarranty("");
      setNotes("");
    }
    setErrors({});
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [open, isEdit, product, state.suppliers]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!model.trim()) next.model = "Model is required";
    const buy = parseFloat(purchasePrice);
    const sell = sellingPrice.trim() ? parseFloat(sellingPrice) : 0;
    if (!purchasePrice || buy <= 0) next.purchasePrice = "Purchase price must be greater than 0";
    if (sellingPrice.trim() && sell < 0) next.sellingPrice = "Selling price cannot be negative";
    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 0) next.quantity = "Quantity must be 0 or more";
    if (!color.trim()) next.color = "Color is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const buy = parseFloat(purchasePrice);
    const sell = sellingPrice.trim() ? parseFloat(sellingPrice) : 0;
    const qty = parseInt(quantity, 10) || 0;
    const supplier = state.suppliers.find((s) => s.id === supplierId);

    const payload = {
      brand,
      model: model.trim(),
      variant: variant.trim() || undefined,
      color: color.trim(),
      storage: storage.trim() || undefined,
      condition,
      purchasePrice: buy,
      sellingPrice: sell,
      quantity: qty,
      lowStockThreshold: 2,
      images: [] as string[],
      accessories: [] as string[],
      imei: imei.trim() || undefined,
      barcode: barcode.trim() || undefined,
      supplier: supplier?.name,
      purchaseDate: purchaseDate || undefined,
      warranty: warranty.trim() || undefined,
      notes: notes.trim() || undefined,
      isDeleted: false,
    };

    if (isEdit && product) {
      const ok = updateProduct({ id: product.id, updates: payload });
      if (!ok) {
        toast.error("Failed to update product");
        return;
      }
      toast.success("Product updated successfully");
    } else {
      const ok = addProduct(payload);
      if (!ok) {
        toast.error("Failed to add product");
        return;
      }
      toast.success("Product added successfully");
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Product" : "Add Product"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update product details. Prices are never auto-calculated."
              : "Enter all product details manually. Purchase and selling prices are independent."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 tab:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Brand *</label>
              <select value={brand} onChange={(e) => setBrand(e.target.value)} className={selectClass}>
                {PHONE_BRANDS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Model *</label>
              <Input value={model} onChange={(e) => setModel(e.target.value)} />
              {errors.model && <p className="mt-1 text-xs text-red-400">{errors.model}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 tab:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Variant</label>
              <Input value={variant} onChange={(e) => setVariant(e.target.value)} placeholder="Pro, Plus..." />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Color *</label>
              <Input value={color} onChange={(e) => setColor(e.target.value)} placeholder="Black Titanium" />
              {errors.color && <p className="mt-1 text-xs text-red-400">{errors.color}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Storage</label>
              <Input value={storage} onChange={(e) => setStorage(e.target.value)} placeholder="256GB" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 tab:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Purchase Price *</label>
              <Input type="number" min="0" step="0.01" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} />
              {errors.purchasePrice && <p className="mt-1 text-xs text-red-400">{errors.purchasePrice}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Selling Price (optional)</label>
              <Input type="number" min="0" step="0.01" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} placeholder="Set at sale time if empty" />
              {errors.sellingPrice && <p className="mt-1 text-xs text-red-400">{errors.sellingPrice}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 tab:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Quantity *</label>
              <Input type="number" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
              {errors.quantity && <p className="mt-1 text-xs text-red-400">{errors.quantity}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Condition *</label>
              <select value={condition} onChange={(e) => setCondition(e.target.value as ProductCondition)} className={selectClass}>
                {PRODUCT_CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Purchase Date</label>
              <Input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 tab:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">IMEI (optional)</label>
              <Input value={imei} onChange={(e) => setImei(e.target.value)} disabled={!!isEdit} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Barcode</label>
              <Input value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="Auto-generated if empty" disabled={!!isEdit} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 tab:grid-cols-2">
            {state.suppliers.length > 0 && (
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">Supplier</label>
                <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className={selectClass}>
                  <option value="">None</option>
                  {state.suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-400">Warranty (optional)</label>
              <Input value={warranty} onChange={(e) => setWarranty(e.target.value)} placeholder="1 Year Apple Warranty" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-400">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900/80 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              placeholder="Additional notes..."
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              {isEdit ? "Save Changes" : "Save Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Backward-compatible export
export function AddProductDialog(props: Omit<ProductFormDialogProps, "mode" | "product">) {
  return <ProductFormDialog {...props} mode="add" />;
}
