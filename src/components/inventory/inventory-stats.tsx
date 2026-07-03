"use client";

import { motion } from "framer-motion";
import { SummaryCard } from "@/components/ui/summary-card";
import { formatCurrency } from "@/lib/utils";
import type { InventoryStats } from "@/lib/inventory-utils";

interface InventoryStatsCardsProps {
  stats: InventoryStats;
}

export function InventoryStatsCards({ stats }: InventoryStatsCardsProps) {
  const cards = [
    { title: "Total Products", value: stats.totalProducts.toLocaleString() },
    { title: "Total Units", value: stats.totalUnits.toLocaleString() },
    { title: "Inventory Value", value: formatCurrency(stats.inventoryValue) },
    { title: "Potential Sales", value: formatCurrency(stats.potentialSalesValue), className: "text-emerald-500" },
    { title: "Expected Profit", value: formatCurrency(stats.expectedProfit), className: "text-emerald-400" },
    { title: "Out of Stock", value: stats.outOfStock.toLocaleString(), className: stats.outOfStock > 0 ? "text-red-400" : undefined },
    { title: "Low Stock", value: stats.lowStock.toLocaleString(), className: stats.lowStock > 0 ? "text-amber-400" : undefined },
    { title: "Archived", value: stats.archivedProducts.toLocaleString() },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-2 gap-3 tab:grid-cols-4 desk:grid-cols-8"
    >
      {cards.map((card) => (
        <SummaryCard
          key={card.title}
          title={card.title}
          value={card.value}
          valueClassName={card.className}
        />
      ))}
    </motion.div>
  );
}
