import type { Product, StockHistoryRecord } from "@/types";
import type { AppState } from "@/lib/store/types";

export function productDisplayName(p: Product): string {
  const parts = [p.brand, p.model, p.variant, p.storage].filter(Boolean);
  return parts.join(" ");
}

export function generateBarcode(existingBarcodes: string[]): string {
  let code: string;
  do {
    code = `TT-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  } while (existingBarcodes.includes(code));
  return code;
}

export function normalizeProduct(raw: Product): Product {
  return {
    ...raw,
    isDeleted: raw.isDeleted ?? false,
    lowStockThreshold: raw.lowStockThreshold ?? 2,
    images: raw.images ?? [],
    accessories: raw.accessories ?? [],
  };
}

export function productHasHistory(state: AppState, product: Product): boolean {
  const name = productDisplayName(product);
  const inSales = state.sales.some((s) =>
    s.items.some((i) => i.productId === product.id || i.name === name)
  );
  const inPurchases = state.purchases.some((p) =>
    p.items.some((i) => i.name === name || i.name === `${product.brand} ${product.model}`)
  );
  return inSales || inPurchases;
}

export interface ProductHistoryEntry {
  id: string;
  type: "PURCHASE" | "SALE" | "ADJUSTMENT" | "RETURN";
  description: string;
  quantity: number;
  amount?: number;
  date: string;
}

export function getProductHistory(state: AppState, productId: string): ProductHistoryEntry[] {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return [];

  const entries: ProductHistoryEntry[] = [];
  const name = productDisplayName(product);

  for (const purchase of state.purchases) {
    for (const item of purchase.items) {
      if (item.name === name || item.name === `${product.brand} ${product.model}`) {
        entries.push({
          id: `${purchase.id}-${item.name}`,
          type: "PURCHASE",
          description: `Purchase ${purchase.invoiceNumber}`,
          quantity: item.quantity,
          amount: item.price * item.quantity,
          date: purchase.createdAt,
        });
      }
    }
  }

  for (const sale of state.sales) {
    for (const item of sale.items) {
      if (item.productId === productId || item.name === name) {
        entries.push({
          id: `${sale.id}-${item.name}`,
          type: "SALE",
          description: `Sale ${sale.invoiceNumber}`,
          quantity: item.quantity,
          amount: item.price * item.quantity,
          date: sale.createdAt,
        });
      }
    }
  }

  for (const record of state.stockHistory) {
    if (record.productId === productId) {
      entries.push({
        id: record.id,
        type: record.action === "RETURN" ? "RETURN" : "ADJUSTMENT",
        description: record.notes || record.reason || record.action,
        quantity: record.quantity,
        date: record.createdAt,
      });
    }
  }

  return entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getProductProfit(state: AppState, product: Product): number {
  const history = getProductHistory(state, product.id);
  let profit = 0;
  for (const entry of history) {
    if (entry.type === "SALE" && entry.amount) {
      profit += entry.amount - product.purchasePrice * entry.quantity;
    }
  }
  return profit;
}

export interface InventoryStats {
  totalProducts: number;
  totalUnits: number;
  inventoryValue: number;
  potentialSalesValue: number;
  expectedProfit: number;
  outOfStock: number;
  lowStock: number;
  archivedProducts: number;
}

export function getInventoryStats(products: Product[]): InventoryStats {
  const active = products.filter((p) => !p.isDeleted);
  const archived = products.filter((p) => p.isDeleted);

  return {
    totalProducts: active.length,
    totalUnits: active.reduce((s, p) => s + p.quantity, 0),
    inventoryValue: active.reduce((s, p) => s + p.purchasePrice * p.quantity, 0),
    potentialSalesValue: active.reduce((s, p) => s + p.sellingPrice * p.quantity, 0),
    expectedProfit: active.reduce(
      (s, p) => s + (p.sellingPrice - p.purchasePrice) * p.quantity,
      0
    ),
    outOfStock: active.filter((p) => p.quantity === 0).length,
    lowStock: active.filter((p) => p.quantity > 0 && p.quantity <= p.lowStockThreshold).length,
    archivedProducts: archived.length,
  };
}

export type StockFilter = "all" | "in_stock" | "out_of_stock" | "archived";
export type SortOption = "newest" | "oldest" | "price_high" | "price_low";
export type ViewTab = "all" | "active" | "archived";

export function filterProducts(
  products: Product[],
  opts: {
    search: string;
    brand: string;
    supplier: string;
    condition: string;
    storage: string;
    stockFilter: StockFilter;
    viewTab: ViewTab;
    sort: SortOption;
  }
): Product[] {
  let result = [...products];

  if (opts.viewTab === "active") {
    result = result.filter((p) => !p.isDeleted);
  } else if (opts.viewTab === "archived") {
    result = result.filter((p) => p.isDeleted);
  }

  if (opts.stockFilter === "in_stock") {
    result = result.filter((p) => p.quantity > 0);
  } else if (opts.stockFilter === "out_of_stock") {
    result = result.filter((p) => p.quantity === 0);
  } else if (opts.stockFilter === "archived") {
    result = result.filter((p) => p.isDeleted);
  }

  if (opts.brand !== "all") {
    result = result.filter((p) => p.brand === opts.brand);
  }
  if (opts.supplier !== "all") {
    result = result.filter((p) => p.supplier === opts.supplier);
  }
  if (opts.condition !== "all") {
    result = result.filter((p) => p.condition === opts.condition);
  }
  if (opts.storage !== "all") {
    result = result.filter((p) => p.storage === opts.storage);
  }

  if (opts.search.trim()) {
    const q = opts.search.toLowerCase();
    result = result.filter(
      (p) =>
        p.brand.toLowerCase().includes(q) ||
        p.model.toLowerCase().includes(q) ||
        p.variant?.toLowerCase().includes(q) ||
        p.imei?.includes(opts.search) ||
        p.barcode?.toLowerCase().includes(q) ||
        p.supplier?.toLowerCase().includes(q) ||
        p.color?.toLowerCase().includes(q) ||
        p.storage?.toLowerCase().includes(q) ||
        p.condition.toLowerCase().includes(q)
    );
  }

  switch (opts.sort) {
    case "newest":
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case "oldest":
      result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      break;
    case "price_high":
      result.sort((a, b) => b.sellingPrice - a.sellingPrice);
      break;
    case "price_low":
      result.sort((a, b) => a.sellingPrice - b.sellingPrice);
      break;
  }

  return result;
}
