"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { useSession } from "next-auth/react";
import { INITIAL_STATE } from "./initial-state";
import { normalizeState } from "./normalize-state";
import { appReducer, type AppAction } from "./reducer";
import type {
  AppState,
  AuditMeta,
  NewProductInput,
  NewCustomerInput,
  NewSupplierInput,
  CreateSaleInput,
  CreatePurchaseInput,
  CreateExpenseInput,
  CashTransferInput,
  CreateRepairInput,
  UpdateProductInput,
  AdjustStockInput,
  DuplicateProductInput,
  BulkProductInput,
  BulkUpdateSupplierInput,
  BulkUpdatePricesInput,
} from "./types";
import {
  getDashboardStats,
  getChartOfAccounts,
  getMonthlyChartData,
  getTopSellingPhones,
  getRecentTransactions,
  getNotifications,
} from "./accounting-engine";

const STORAGE_KEY = "tawakkal-tech-store-v2";

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  auditMeta: AuditMeta;
  addProduct: (input: Omit<NewProductInput, "meta">) => boolean;
  updateProduct: (input: Omit<UpdateProductInput, "meta">) => boolean;
  archiveProduct: (productId: string) => boolean;
  restoreProduct: (productId: string) => boolean;
  permanentDeleteProduct: (productId: string) => boolean;
  adjustStock: (input: Omit<AdjustStockInput, "meta">) => boolean;
  duplicateProduct: (productId: string) => boolean;
  bulkArchive: (productIds: string[]) => boolean;
  bulkRestore: (productIds: string[]) => boolean;
  bulkDelete: (productIds: string[]) => boolean;
  bulkUpdateSupplier: (productIds: string[], supplier: string) => boolean;
  bulkUpdatePrices: (productIds: string[], purchasePrice?: number, sellingPrice?: number) => boolean;
  addCustomer: (input: NewCustomerInput) => boolean;
  addSupplier: (input: NewSupplierInput) => string | null;
  createSale: (input: CreateSaleInput) => boolean;
  deleteSale: (saleId: string) => boolean;
  createPurchase: (input: CreatePurchaseInput) => boolean;
  deletePurchase: (purchaseId: string) => boolean;
  addExpense: (input: CreateExpenseInput) => boolean;
  deleteExpense: (expenseId: string) => boolean;
  cashTransfer: (input: CashTransferInput) => boolean;
  recordCustomerPayment: (customerId: string, amount: number, method: CreateSaleInput["paymentMethod"]) => boolean;
  recordSupplierPayment: (supplierId: string, amount: number, method: CreateSaleInput["paymentMethod"]) => boolean;
  addRepair: (input: CreateRepairInput) => boolean;
  deleteRepair: (repairId: string) => boolean;
  deleteCustomer: (customerId: string) => boolean;
  deleteSupplier: (supplierId: string) => boolean;
  resetStore: () => void;
  stats: ReturnType<typeof getDashboardStats>;
  chartOfAccounts: ReturnType<typeof getChartOfAccounts>;
  monthlyChartData: ReturnType<typeof getMonthlyChartData>;
  topSellingPhones: ReturnType<typeof getTopSellingPhones>;
  recentTransactions: ReturnType<typeof getRecentTransactions>;
  notifications: ReturnType<typeof getNotifications>;
  error: string | null;
  clearError: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  if (typeof window === "undefined") return INITIAL_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeState(JSON.parse(raw) as Partial<AppState>);
  } catch {
    /* ignore */
  }
  return INITIAL_STATE;
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE);

  const auditMeta = useMemo<AuditMeta>(
    () => ({
      user: session?.user?.name || session?.user?.email || "Admin",
      ipAddress: "N/A",
    }),
    [session]
  );

  useEffect(() => {
    dispatch({ type: "HYDRATE", payload: loadState() });
    queueMicrotask(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const run = useCallback((action: AppAction): boolean => {
    try {
      dispatch(action);
      setError(null);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      return false;
    }
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      dispatch,
      auditMeta,
      addProduct: (input) => run({ type: "ADD_PRODUCT", payload: { ...input, meta: auditMeta } }),
      updateProduct: (input) => run({ type: "UPDATE_PRODUCT", payload: { ...input, meta: auditMeta } }),
      archiveProduct: (productId) => run({ type: "ARCHIVE_PRODUCT", payload: { productId, meta: auditMeta } }),
      restoreProduct: (productId) => run({ type: "RESTORE_PRODUCT", payload: { productId, meta: auditMeta } }),
      permanentDeleteProduct: (productId) =>
        run({ type: "PERMANENT_DELETE_PRODUCT", payload: { productId, meta: auditMeta } }),
      adjustStock: (input) => run({ type: "ADJUST_STOCK", payload: { ...input, meta: auditMeta } }),
      duplicateProduct: (productId) =>
        run({ type: "DUPLICATE_PRODUCT", payload: { productId, meta: auditMeta } }),
      bulkArchive: (productIds) => run({ type: "BULK_ARCHIVE", payload: { productIds, meta: auditMeta } }),
      bulkRestore: (productIds) => run({ type: "BULK_RESTORE", payload: { productIds, meta: auditMeta } }),
      bulkDelete: (productIds) => run({ type: "BULK_DELETE", payload: { productIds, meta: auditMeta } }),
      bulkUpdateSupplier: (productIds, supplier) =>
        run({ type: "BULK_UPDATE_SUPPLIER", payload: { productIds, supplier, meta: auditMeta } }),
      bulkUpdatePrices: (productIds, purchasePrice, sellingPrice) =>
        run({ type: "BULK_UPDATE_PRICES", payload: { productIds, purchasePrice, sellingPrice, meta: auditMeta } }),
      addCustomer: (input) => run({ type: "ADD_CUSTOMER", payload: { ...input, meta: auditMeta } }),
      addSupplier: (input) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        const ok = run({ type: "ADD_SUPPLIER", payload: { ...input, id, meta: auditMeta } });
        return ok ? id : null;
      },
      createSale: (input) => run({ type: "CREATE_SALE", payload: { ...input, meta: auditMeta } }),
      deleteSale: (saleId) => run({ type: "DELETE_SALE", payload: { saleId, meta: auditMeta } }),
      createPurchase: (input) => run({ type: "CREATE_PURCHASE", payload: { ...input, meta: auditMeta } }),
      deletePurchase: (purchaseId) =>
        run({ type: "DELETE_PURCHASE", payload: { purchaseId, meta: auditMeta } }),
      addExpense: (input) => run({ type: "ADD_EXPENSE", payload: { ...input, meta: auditMeta } }),
      deleteExpense: (expenseId) =>
        run({ type: "DELETE_EXPENSE", payload: { expenseId, meta: auditMeta } }),
      cashTransfer: (input) => run({ type: "CASH_TRANSFER", payload: { ...input, meta: auditMeta } }),
      recordCustomerPayment: (customerId, amount, method) =>
        run({ type: "RECORD_CUSTOMER_PAYMENT", payload: { customerId, amount, method, meta: auditMeta } }),
      recordSupplierPayment: (supplierId, amount, method) =>
        run({ type: "RECORD_SUPPLIER_PAYMENT", payload: { supplierId, amount, method, meta: auditMeta } }),
      addRepair: (input) => run({ type: "ADD_REPAIR", payload: { ...input, meta: auditMeta } }),
      deleteRepair: (repairId) => run({ type: "DELETE_REPAIR", payload: { repairId, meta: auditMeta } }),
      deleteCustomer: (customerId) =>
        run({ type: "DELETE_CUSTOMER", payload: { customerId, meta: auditMeta } }),
      deleteSupplier: (supplierId) =>
        run({ type: "DELETE_SUPPLIER", payload: { supplierId, meta: auditMeta } }),
      resetStore: () => {
        localStorage.removeItem(STORAGE_KEY);
        dispatch({ type: "RESET" });
      },
      stats: getDashboardStats(state),
      chartOfAccounts: getChartOfAccounts(state),
      monthlyChartData: getMonthlyChartData(state),
      topSellingPhones: getTopSellingPhones(state),
      recentTransactions: getRecentTransactions(state),
      notifications: getNotifications(state),
      error,
      clearError: () => setError(null),
    }),
    [state, run, error, auditMeta]
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppStore must be used within AppStoreProvider");
  return ctx;
}
