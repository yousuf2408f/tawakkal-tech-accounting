import type {
  DashboardStats,
  ChartDataPoint,
  Account,
  Notification,
  Transaction,
  PaymentMethod,
} from "@/types";
import type { AppState } from "./types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function isToday(iso: string) {
  const d = new Date(iso);
  const n = new Date();
  return (
    d.getFullYear() === n.getFullYear() &&
    d.getMonth() === n.getMonth() &&
    d.getDate() === n.getDate()
  );
}

function isBankMethod(m: PaymentMethod) {
  return m === "BANK" || m === "CARD" || m === "JAZZCASH" || m === "EASYPAISA";
}

function isCreditMethod(m: PaymentMethod) {
  return m === "CREDIT";
}

export function getInventoryValue(state: AppState) {
  return state.products
    .filter((p) => !p.isDeleted)
    .reduce((s, p) => s + p.purchasePrice * p.quantity, 0);
}

export function getTotalRevenue(state: AppState) {
  return state.sales.reduce((s, sale) => s + sale.total, 0);
}

export function getTotalCOGS(state: AppState) {
  let cogs = 0;
  for (const sale of state.sales) {
    for (const item of sale.items) {
      const product = state.products.find((p) =>
        p.id === item.productId || `${p.brand} ${p.model}` === item.name
      );
      if (product) cogs += product.purchasePrice * item.quantity;
    }
  }
  return cogs;
}

export function getTotalExpenses(state: AppState) {
  return state.expenses.reduce((s, e) => s + e.amount, 0);
}

export function getOutstandingCustomerPayments(state: AppState) {
  return state.customers.reduce((s, c) => s + c.outstandingBalance, 0);
}

export function getOutstandingSupplierPayments(state: AppState) {
  return state.suppliers.reduce((s, s_) => s + s_.outstandingBalance, 0);
}

export function getLowStockCount(state: AppState) {
  return state.products.filter((p) => !p.isDeleted && p.quantity <= p.lowStockThreshold).length;
}

export function getDashboardStats(state: AppState): DashboardStats {
  const todaySales = state.sales
    .filter((s) => isToday(s.createdAt))
    .reduce((sum, s) => sum + s.total, 0);
  const todayPurchases = state.purchases
    .filter((p) => isToday(p.createdAt))
    .reduce((sum, p) => sum + p.total, 0);
  const totalRevenue = getTotalRevenue(state);
  const totalProfit = totalRevenue - getTotalCOGS(state) - getTotalExpenses(state);

  return {
    todaySales,
    todayPurchases,
    totalRevenue,
    totalProfit,
    outstandingCustomerPayments: getOutstandingCustomerPayments(state),
    outstandingSupplierPayments: getOutstandingSupplierPayments(state),
    cashBalance: state.cashBalance,
    bankBalance: state.bankBalance,
    inventoryValue: getInventoryValue(state),
    lowStockCount: getLowStockCount(state),
  };
}

export function getChartOfAccounts(state: AppState): Account[] {
  const inventory = getInventoryValue(state);
  const receivable = getOutstandingCustomerPayments(state);
  const payable = getOutstandingSupplierPayments(state);
  const revenue = getTotalRevenue(state);
  const cogs = getTotalCOGS(state);
  const opex = getTotalExpenses(state);
  const equity =
    state.cashBalance +
    state.bankBalance +
    inventory +
    receivable -
    payable -
    (revenue - cogs - opex);

  return [
    { id: "1", code: "1000", name: "Cash", type: "ASSET", balance: state.cashBalance },
    { id: "2", code: "1010", name: "Bank Account", type: "ASSET", balance: state.bankBalance },
    { id: "3", code: "1200", name: "Inventory", type: "ASSET", balance: inventory },
    { id: "4", code: "1300", name: "Accounts Receivable", type: "ASSET", balance: receivable },
    { id: "5", code: "2000", name: "Accounts Payable", type: "LIABILITY", balance: payable },
    { id: "6", code: "3000", name: "Owner's Equity", type: "EQUITY", balance: Math.max(0, equity) },
    { id: "7", code: "4000", name: "Sales Revenue", type: "REVENUE", balance: revenue },
    { id: "8", code: "5000", name: "Cost of Goods Sold", type: "EXPENSE", balance: cogs },
    { id: "9", code: "5100", name: "Operating Expenses", type: "EXPENSE", balance: opex },
  ];
}

export function getMonthlyChartData(state: AppState): ChartDataPoint[] {
  const year = new Date().getFullYear();
  return MONTHS.map((month, idx) => {
    const sales = state.sales
      .filter((s) => {
        const d = new Date(s.createdAt);
        return d.getFullYear() === year && d.getMonth() === idx;
      })
      .reduce((sum, s) => sum + s.total, 0);

    const expenses = state.expenses
      .filter((e) => {
        const d = new Date(e.date);
        return d.getFullYear() === year && d.getMonth() === idx;
      })
      .reduce((sum, e) => sum + e.amount, 0);

    const monthSales = state.sales.filter((s) => {
      const d = new Date(s.createdAt);
      return d.getFullYear() === year && d.getMonth() === idx;
    });
    let cogs = 0;
    for (const sale of monthSales) {
      for (const item of sale.items) {
        const product = state.products.find((p) => `${p.brand} ${p.model}` === item.name);
        if (product) cogs += product.purchasePrice * item.quantity;
      }
    }

    return { month, sales, profit: sales - cogs - expenses, expenses };
  });
}

export function getTopSellingPhones(state: AppState) {
  const map = new Map<string, { model: string; brand: string; sold: number; revenue: number }>();
  for (const sale of state.sales) {
    for (const item of sale.items) {
      const key = item.name;
      const existing = map.get(key) || {
        model: item.name,
        brand: item.name.split(" ")[0] || "",
        sold: 0,
        revenue: 0,
      };
      existing.sold += item.quantity;
      existing.revenue += item.price * item.quantity;
      map.set(key, existing);
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 5);
}

export function getRecentTransactions(state: AppState): Transaction[] {
  const txs: Transaction[] = [];

  state.sales.forEach((s) => {
    txs.push({
      id: `sale-${s.id}`,
      type: "SALE",
      description: `${s.invoiceNumber} - ${s.customerName}`,
      amount: s.total,
      createdAt: s.createdAt,
    });
  });
  state.purchases.forEach((p) => {
    txs.push({
      id: `pur-${p.id}`,
      type: "PURCHASE",
      description: `${p.invoiceNumber} - ${p.supplierName}`,
      amount: -p.total,
      createdAt: p.createdAt,
    });
  });
  state.expenses.forEach((e) => {
    txs.push({
      id: `exp-${e.id}`,
      type: "EXPENSE",
      description: e.description,
      amount: -e.amount,
      createdAt: e.date,
    });
  });

  return txs
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10);
}

export function getNotifications(state: AppState): Notification[] {
  const list: Notification[] = [];
  const now = new Date().toISOString();

  state.products
    .filter((p) => !p.isDeleted && p.quantity <= p.lowStockThreshold)
    .forEach((p) => {
      list.push({
        id: `low-${p.id}`,
        type: "LOW_STOCK",
        title: "Low Stock Alert",
        message: `${p.brand} ${p.model} has only ${p.quantity} unit(s) left`,
        isRead: false,
        link: "/inventory",
        createdAt: now,
      });
    });

  state.customers
    .filter((c) => c.outstandingBalance > 0)
    .forEach((c) => {
      list.push({
        id: `due-c-${c.id}`,
        type: "DUE_PAYMENT",
        title: "Customer Payment Due",
        message: `${c.name} owes ${c.outstandingBalance.toLocaleString()} PKR`,
        isRead: false,
        link: "/customers",
        createdAt: now,
      });
    });

  state.suppliers
    .filter((s) => s.outstandingBalance > 0)
    .forEach((s) => {
      list.push({
        id: `due-s-${s.id}`,
        type: "SUPPLIER_PAYMENT",
        title: "Supplier Payment Due",
        message: `${s.name} - ${s.outstandingBalance.toLocaleString()} PKR due`,
        isRead: false,
        link: "/suppliers",
        createdAt: now,
      });
    });

  return list;
}

export { isBankMethod, isCreditMethod };
