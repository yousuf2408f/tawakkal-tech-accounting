"use client";

import {
  MoreVertical,
  ShoppingCart,
  Pencil,
  Package,
  History,
  Printer,
  Copy,
  Archive,
  ArchiveRestore,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Product } from "@/types";
import type { InventoryRole } from "@/lib/permissions";
import {
  canSellProduct,
  canEditProduct,
  canArchiveProduct,
  canRestoreProduct,
  canDeleteProduct,
  canPermanentDelete,
} from "@/lib/permissions";

export interface ProductActionHandlers {
  onSell: (product: Product) => void;
  onEdit: (product: Product) => void;
  onAdjustStock: (product: Product) => void;
  onViewHistory: (product: Product) => void;
  onPrintBarcode: (product: Product) => void;
  onDuplicate: (product: Product) => void;
  onArchive: (product: Product) => void;
  onRestore: (product: Product) => void;
  onDelete: (product: Product) => void;
  onPermanentDelete: (product: Product) => void;
}

interface ProductActionsMenuProps {
  product: Product;
  role: InventoryRole;
  handlers: ProductActionHandlers;
}

export function ProductActionsMenu({ product, role, handlers }: ProductActionsMenuProps) {
  const isArchived = product.isDeleted;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Product actions">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {!isArchived && canSellProduct(role) && product.quantity > 0 && (
          <DropdownMenuItem onClick={() => handlers.onSell(product)}>
            <ShoppingCart className="h-4 w-4" />
            Sell Product
          </DropdownMenuItem>
        )}
        {canEditProduct(role) && !isArchived && (
          <DropdownMenuItem onClick={() => handlers.onEdit(product)}>
            <Pencil className="h-4 w-4" />
            Edit Product
          </DropdownMenuItem>
        )}
        {canEditProduct(role) && !isArchived && (
          <DropdownMenuItem onClick={() => handlers.onAdjustStock(product)}>
            <Package className="h-4 w-4" />
            Adjust Stock
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => handlers.onViewHistory(product)}>
          <History className="h-4 w-4" />
          View History
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handlers.onPrintBarcode(product)}>
          <Printer className="h-4 w-4" />
          Print Barcode
        </DropdownMenuItem>
        {canEditProduct(role) && !isArchived && (
          <DropdownMenuItem onClick={() => handlers.onDuplicate(product)}>
            <Copy className="h-4 w-4" />
            Duplicate Product
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        {isArchived ? (
          <>
            {canRestoreProduct(role) && (
              <DropdownMenuItem onClick={() => handlers.onRestore(product)}>
                <ArchiveRestore className="h-4 w-4" />
                Restore Product
              </DropdownMenuItem>
            )}
            {canPermanentDelete(role) && (
              <DropdownMenuItem destructive onClick={() => handlers.onPermanentDelete(product)}>
                <Trash2 className="h-4 w-4" />
                Delete Permanently
              </DropdownMenuItem>
            )}
          </>
        ) : (
          canArchiveProduct(role) && (
            <DropdownMenuItem onClick={() => handlers.onArchive(product)}>
              <Archive className="h-4 w-4" />
              Archive Product
            </DropdownMenuItem>
          )
        )}
        {!isArchived && canDeleteProduct(role) && (
          <DropdownMenuItem destructive onClick={() => handlers.onDelete(product)}>
            <Trash2 className="h-4 w-4" />
            Delete Product
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
