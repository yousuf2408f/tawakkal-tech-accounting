export type ProductCondition =
  | "BRAND_NEW"
  | "OPEN_BOX"
  | "USED"
  | "PTA_APPROVED"
  | "NON_PTA";

export type PaymentMethod =
  | "CASH"
  | "BANK"
  | "CARD"
  | "JAZZCASH"
  | "EASYPAISA"
  | "CREDIT";

export type PaymentStatus = "PAID" | "PARTIAL" | "UNPAID" | "OVERDUE";

export type StockAdjustmentReason =
  | "PURCHASE"
  | "DAMAGE"
  | "LOST"
  | "RETURNED"
  | "MANUAL_ADJUSTMENT";

export interface StockHistoryRecord {
  id: string;
  productId: string;
  action: "PURCHASE" | "SALE" | "ADJUSTMENT" | "RETURN" | "RESTOCK";
  adjustmentType?: "INCREASE" | "DECREASE";
  reason?: StockAdjustmentReason;
  quantity: number;
  previousQty: number;
  newQty: number;
  notes?: string;
  reference?: string;
  createdAt: string;
}

export interface Product {
  id: string;
  brand: string;
  model: string;
  variant?: string;
  storage?: string;
  ram?: string;
  color?: string;
  imei?: string;
  serialNumber?: string;
  condition: ProductCondition;
  batteryHealth?: number;
  purchasePrice: number;
  sellingPrice: number;
  supplier?: string;
  quantity: number;
  lowStockThreshold: number;
  images: string[];
  warranty?: string;
  accessories: string[];
  notes?: string;
  barcode?: string;
  purchaseDate?: string;
  isDeleted?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  cnic?: string;
  address?: string;
  totalPurchases: number;
  outstandingBalance: number;
  notes?: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  contactPerson?: string;
  outstandingBalance: number;
  notes?: string;
  createdAt: string;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone: string;
  items: { productId?: string; name: string; quantity: number; price: number }[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paidAmount: number;
  dueAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface Purchase {
  id: string;
  invoiceNumber: string;
  supplierName: string;
  items: { name: string; quantity: number; price: number; imei?: string }[];
  subtotal: number;
  tax: number;
  total: number;
  paidAmount: number;
  dueAmount: number;
  paymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  paymentMethod: PaymentMethod;
  date: string;
}

export interface Warranty {
  id: string;
  customerName: string;
  device: string;
  imei: string;
  startDate: string;
  expiryDate: string;
  status: "ACTIVE" | "EXPIRED" | "CLAIMED" | "VOID";
}

export interface Repair {
  id: string;
  customerName: string;
  device: string;
  imei?: string;
  issue: string;
  technician?: string;
  repairCost: number;
  partsUsed: string[];
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "DELIVERED" | "CANCELLED";
  deliveryDate?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  type: string;
  description: string;
  amount: number;
  reference?: string;
  createdAt: string;
}

export interface DashboardStats {
  todaySales: number;
  todayPurchases: number;
  totalRevenue: number;
  totalProfit: number;
  outstandingCustomerPayments: number;
  outstandingSupplierPayments: number;
  cashBalance: number;
  bankBalance: number;
  inventoryValue: number;
  lowStockCount: number;
}

export interface ChartDataPoint {
  month: string;
  sales: number;
  profit: number;
  expenses: number;
}

export interface Account {
  id: string;
  code: string;
  name: string;
  type: "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE";
  balance: number;
}
