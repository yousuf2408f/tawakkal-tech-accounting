import type {
  Product,
  Customer,
  Supplier,
  Sale,
  Purchase,
  Expense,
  Warranty,
  Repair,
  PaymentMethod,
  StockHistoryRecord,
  StockAdjustmentReason,
} from "@/types";

export interface CashBankTx {
  id: string;
  type: string;
  amount: number;
  description: string;
  balance: number;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  entity: string;
  entityId?: string;
  details: string;
  ipAddress?: string;
  createdAt: string;
}

export interface AuditMeta {
  user: string;
  ipAddress?: string;
}

export interface SaleItemInput {
  productId: string;
  quantity: number;
  unitPrice?: number;
  discount?: number;
}

export interface PurchaseItemInput {
  productId?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  imei?: string;
  brand?: string;
  model?: string;
  sellingPrice?: number;
}

export interface CreateSaleInput {
  customerId?: string;
  customerName: string;
  customerPhone: string;
  items: SaleItemInput[];
  discount?: number;
  tax?: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
  meta?: AuditMeta;
}

export interface CreatePurchaseInput {
  supplierId: string;
  items: PurchaseItemInput[];
  tax?: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
  meta?: AuditMeta;
}

export interface CreateExpenseInput {
  category: string;
  amount: number;
  description: string;
  paymentMethod: PaymentMethod;
  date?: string;
  meta?: AuditMeta;
}

export interface CreateRepairInput {
  customerName: string;
  device: string;
  imei?: string;
  issue: string;
  technician?: string;
  repairCost: number;
  partsUsed?: string[];
  meta?: AuditMeta;
}

export interface CashTransferInput {
  type: "CASH_IN" | "CASH_OUT" | "BANK_DEPOSIT" | "BANK_WITHDRAWAL" | "TRANSFER";
  amount: number;
  description: string;
  meta?: AuditMeta;
}

export interface UpdateProductInput {
  id: string;
  updates: Partial<Omit<Product, "id" | "createdAt">>;
  meta?: AuditMeta;
}

export interface AdjustStockInput {
  productId: string;
  type: "INCREASE" | "DECREASE";
  quantity: number;
  reason: StockAdjustmentReason;
  notes?: string;
  meta?: AuditMeta;
}

export interface DuplicateProductInput {
  productId: string;
  meta?: AuditMeta;
}

export interface BulkProductInput {
  productIds: string[];
  meta?: AuditMeta;
}

export interface BulkUpdateSupplierInput {
  productIds: string[];
  supplier: string;
  meta?: AuditMeta;
}

export interface BulkUpdatePricesInput {
  productIds: string[];
  purchasePrice?: number;
  sellingPrice?: number;
  meta?: AuditMeta;
}

export interface AppState {
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  sales: Sale[];
  purchases: Purchase[];
  expenses: Expense[];
  warranties: Warranty[];
  repairs: Repair[];
  cashBalance: number;
  bankBalance: number;
  cashTransactions: CashBankTx[];
  bankTransactions: CashBankTx[];
  auditLogs: AuditLog[];
  stockHistory: StockHistoryRecord[];
  counters: { sale: number; purchase: number };
}

export type NewProductInput = Omit<Product, "id" | "createdAt" | "updatedAt"> & {
  meta?: AuditMeta;
};

export type NewCustomerInput = Omit<Customer, "id" | "createdAt" | "totalPurchases" | "outstandingBalance"> & {
  meta?: AuditMeta;
};

export type NewSupplierInput = Omit<Supplier, "id" | "createdAt" | "outstandingBalance"> & {
  meta?: AuditMeta;
};
