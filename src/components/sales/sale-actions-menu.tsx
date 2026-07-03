"use client";

import {
  MoreVertical,
  Printer,
  FileText,
  MessageCircle,
  Mail,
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
import type { Sale } from "@/types";
import { exportToPDF } from "@/lib/export";

interface SaleActionsMenuProps {
  sale: Sale;
  onDelete: (sale: Sale) => void;
}

export function SaleActionsMenu({ sale, onDelete }: SaleActionsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Sale actions">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print Invoice
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            exportToPDF(
              [
                {
                  Invoice: sale.invoiceNumber,
                  Customer: sale.customerName,
                  Total: sale.total,
                  Paid: sale.paidAmount,
                  Due: sale.dueAmount,
                },
              ],
              sale.invoiceNumber
            )
          }
        >
          <FileText className="h-4 w-4" />
          Export PDF
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            window.open(
              `https://wa.me/${sale.customerPhone.replace(/\D/g, "")}?text=Invoice ${sale.invoiceNumber} - Total: ${sale.total}`,
              "_blank"
            )
          }
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            window.open(
              `mailto:?subject=Invoice ${sale.invoiceNumber}&body=Total: ${sale.total}`,
              "_blank"
            )
          }
        >
          <Mail className="h-4 w-4" />
          Email
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onClick={() => onDelete(sale)}>
          <Trash2 className="h-4 w-4" />
          Delete Sale
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
