import type { PaymentStatus, Product } from "@/types";
import type {
  AppState,
  NewProductInput,
  NewCustomerInput,
  NewSupplierInput,
  CreateSaleInput,
  CreatePurchaseInput,
  CreateExpenseInput,
  CashTransferInput,
  CashBankTx,
  AuditLog,
  CreateRepairInput,
  UpdateProductInput,
  AdjustStockInput,
  DuplicateProductInput,
  BulkProductInput,
  BulkUpdateSupplierInput,
  BulkUpdatePricesInput,
  AuditMeta,
} from "./types";
import { INITIAL_STATE } from "./initial-state";
import { normalizeState } from "./normalize-state";
import { isBankMethod, isCreditMethod } from "./accounting-engine";
import { generateBarcode, normalizeProduct, productDisplayName, productHasHistory } from "@/lib/inventory-utils";

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function now() {
  return new Date().toISOString();
}

function paymentStatus(total: number, paid: number): PaymentStatus {
  if (paid <= 0) return "UNPAID";
  if (paid >= total) return "PAID";
  return "PARTIAL";
}

function log(
  entity: string,
  action: string,
  details: string,
  meta?: AuditMeta,
  entityId?: string
): AuditLog {
  return {
    id: uid(),
    user: meta?.user ?? "Admin",
    action,
    entity,
    entityId,
    details,
    ipAddress: meta?.ipAddress ?? "N/A",
    createdAt: now(),
  };
}

function findProductForPurchaseItem(
  products: Product[],
  item: { name: string; imei?: string }
): Product | undefined {
  if (item.imei) {
    const byImei = products.find((p) => p.imei === item.imei && !p.isDeleted);
    if (byImei) return byImei;
  }
  return products.find(
    (p) =>
      !p.isDeleted &&
      (productDisplayName(p) === item.name || `${p.brand} ${p.model}`.trim() === item.name)
  );
}

function applyPayment(
  state: AppState,
  amount: number,
  method: CreateSaleInput["paymentMethod"],
  description: string
): Pick<AppState, "cashBalance" | "bankBalance" | "cashTransactions" | "bankTransactions"> {
  if (amount === 0 || isCreditMethod(method)) {
    return {
      cashBalance: state.cashBalance,
      bankBalance: state.bankBalance,
      cashTransactions: state.cashTransactions,
      bankTransactions: state.bankTransactions,
    };
  }

  if (isBankMethod(method)) {
    const balance = state.bankBalance + amount;
    const tx: CashBankTx = {
      id: uid(),
      type: amount > 0 ? "BANK_DEPOSIT" : "BANK_WITHDRAWAL",
      amount: Math.abs(amount),
      description,
      balance,
      createdAt: now(),
    };
    return {
      cashBalance: state.cashBalance,
      bankBalance: balance,
      cashTransactions: state.cashTransactions,
      bankTransactions: [tx, ...state.bankTransactions],
    };
  }

  const balance = state.cashBalance + amount;
  const tx: CashBankTx = {
    id: uid(),
    type: amount > 0 ? "CASH_IN" : "CASH_OUT",
    amount: Math.abs(amount),
    description,
    balance,
    createdAt: now(),
  };
  return {
    cashBalance: balance,
    bankBalance: state.bankBalance,
    cashTransactions: [tx, ...state.cashTransactions],
    bankTransactions: state.bankTransactions,
  };
}

export type AppAction =
  | { type: "RESET" }
  | { type: "HYDRATE"; payload: AppState }
  | { type: "ADD_PRODUCT"; payload: NewProductInput }
  | { type: "UPDATE_PRODUCT"; payload: UpdateProductInput }
  | { type: "ARCHIVE_PRODUCT"; payload: { productId: string; meta?: AuditMeta } }
  | { type: "RESTORE_PRODUCT"; payload: { productId: string; meta?: AuditMeta } }
  | { type: "PERMANENT_DELETE_PRODUCT"; payload: { productId: string; meta?: AuditMeta } }
  | { type: "ADJUST_STOCK"; payload: AdjustStockInput }
  | { type: "DUPLICATE_PRODUCT"; payload: DuplicateProductInput }
  | { type: "BULK_ARCHIVE"; payload: BulkProductInput }
  | { type: "BULK_RESTORE"; payload: BulkProductInput }
  | { type: "BULK_DELETE"; payload: BulkProductInput }
  | { type: "BULK_UPDATE_SUPPLIER"; payload: BulkUpdateSupplierInput }
  | { type: "BULK_UPDATE_PRICES"; payload: BulkUpdatePricesInput }
  | { type: "ADD_CUSTOMER"; payload: NewCustomerInput }
  | { type: "ADD_SUPPLIER"; payload: NewSupplierInput & { id?: string } }
  | { type: "CREATE_SALE"; payload: CreateSaleInput }
  | { type: "DELETE_SALE"; payload: { saleId: string; meta?: AuditMeta } }
  | { type: "CREATE_PURCHASE"; payload: CreatePurchaseInput }
  | { type: "DELETE_PURCHASE"; payload: { purchaseId: string; meta?: AuditMeta } }
  | { type: "ADD_EXPENSE"; payload: CreateExpenseInput }
  | { type: "DELETE_EXPENSE"; payload: { expenseId: string; meta?: AuditMeta } }
  | { type: "ADD_REPAIR"; payload: CreateRepairInput }
  | { type: "DELETE_REPAIR"; payload: { repairId: string; meta?: AuditMeta } }
  | { type: "DELETE_CUSTOMER"; payload: { customerId: string; meta?: AuditMeta } }
  | { type: "DELETE_SUPPLIER"; payload: { supplierId: string; meta?: AuditMeta } }
  | { type: "CASH_TRANSFER"; payload: CashTransferInput }
  | { type: "RECORD_CUSTOMER_PAYMENT"; payload: { customerId: string; amount: number; method: CreateSaleInput["paymentMethod"]; meta?: AuditMeta } }
  | { type: "RECORD_SUPPLIER_PAYMENT"; payload: { supplierId: string; amount: number; method: CreateSaleInput["paymentMethod"]; meta?: AuditMeta } };

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "RESET":
      return { ...INITIAL_STATE };

    case "HYDRATE":
      return normalizeState(action.payload);

    case "ADD_PRODUCT": {
      const { meta, ...payload } = action.payload;
      const existingBarcodes = state.products.map((p) => p.barcode).filter(Boolean) as string[];
      const product = normalizeProduct({
        ...payload,
        id: uid(),
        barcode: payload.barcode || generateBarcode(existingBarcodes),
        isDeleted: false,
        createdAt: now().split("T")[0],
        updatedAt: now(),
      });
      const stockRecord = payload.quantity > 0 ? {
        id: uid(),
        productId: product.id,
        action: "ADJUSTMENT" as const,
        adjustmentType: "INCREASE" as const,
        reason: "MANUAL_ADJUSTMENT" as const,
        quantity: payload.quantity,
        previousQty: 0,
        newQty: payload.quantity,
        notes: "Initial stock",
        createdAt: now(),
      } : null;
      return {
        ...state,
        products: [...state.products, product],
        stockHistory: stockRecord ? [stockRecord, ...state.stockHistory] : state.stockHistory,
        auditLogs: [
          log("Product", "CREATE", `Added ${productDisplayName(product)}`, meta, product.id),
          ...state.auditLogs,
        ],
      };
    }

    case "UPDATE_PRODUCT": {
      const { id, updates, meta } = action.payload;
      const existing = state.products.find((p) => p.id === id);
      if (!existing) throw new Error("Product not found");

      const product = normalizeProduct({
        ...existing,
        ...updates,
        id,
        updatedAt: now(),
      });

      const changedFields = Object.keys(updates).filter(
        (k) => updates[k as keyof typeof updates] !== existing[k as keyof typeof existing]
      );
      const actionLabel = changedFields.length
        ? `Edited ${changedFields.join(", ")}`
        : "Updated product";

      return {
        ...state,
        products: state.products.map((p) => (p.id === id ? product : p)),
        auditLogs: [
          log("Product", "UPDATE", `${actionLabel} — ${productDisplayName(product)}`, meta, id),
          ...state.auditLogs,
        ],
      };
    }

    case "ARCHIVE_PRODUCT": {
      const { productId, meta } = action.payload;
      const product = state.products.find((p) => p.id === productId);
      if (!product) throw new Error("Product not found");
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === productId ? { ...p, isDeleted: true, updatedAt: now() } : p
        ),
        auditLogs: [
          log("Product", "ARCHIVE", `Archived ${productDisplayName(product)}`, meta, productId),
          ...state.auditLogs,
        ],
      };
    }

    case "RESTORE_PRODUCT": {
      const { productId, meta } = action.payload;
      const product = state.products.find((p) => p.id === productId);
      if (!product) throw new Error("Product not found");
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === productId ? { ...p, isDeleted: false, updatedAt: now() } : p
        ),
        auditLogs: [
          log("Product", "RESTORE", `Restored ${productDisplayName(product)}`, meta, productId),
          ...state.auditLogs,
        ],
      };
    }

    case "PERMANENT_DELETE_PRODUCT": {
      const { productId, meta } = action.payload;
      const product = state.products.find((p) => p.id === productId);
      if (!product) throw new Error("Product not found");
      if (productHasHistory(state, product)) {
        throw new Error("Cannot permanently delete — product has sales or purchase history");
      }
      return {
        ...state,
        products: state.products.filter((p) => p.id !== productId),
        stockHistory: state.stockHistory.filter((h) => h.productId !== productId),
        auditLogs: [
          log("Product", "DELETE", `Permanently deleted ${productDisplayName(product)}`, meta, productId),
          ...state.auditLogs,
        ],
      };
    }

    case "ADJUST_STOCK": {
      const { productId, type, quantity, reason, notes, meta } = action.payload;
      if (quantity <= 0) throw new Error("Quantity must be greater than 0");
      const product = state.products.find((p) => p.id === productId);
      if (!product) throw new Error("Product not found");
      if (product.isDeleted) throw new Error("Cannot adjust stock for archived product");

      const delta = type === "INCREASE" ? quantity : -quantity;
      const newQty = product.quantity + delta;
      if (newQty < 0) throw new Error("Insufficient stock for decrease");

      const record = {
        id: uid(),
        productId,
        action: "ADJUSTMENT" as const,
        adjustmentType: type,
        reason,
        quantity,
        previousQty: product.quantity,
        newQty,
        notes,
        createdAt: now(),
      };

      return {
        ...state,
        products: state.products.map((p) =>
          p.id === productId ? { ...p, quantity: newQty, updatedAt: now() } : p
        ),
        stockHistory: [record, ...state.stockHistory],
        auditLogs: [
          log(
            "Product",
            "STOCK_ADJUST",
            `${type === "INCREASE" ? "Increased" : "Decreased"} stock by ${quantity} (${reason}) — ${productDisplayName(product)}`,
            meta,
            productId
          ),
          ...state.auditLogs,
        ],
      };
    }

    case "DUPLICATE_PRODUCT": {
      const { productId, meta } = action.payload;
      const source = state.products.find((p) => p.id === productId);
      if (!source) throw new Error("Product not found");
      const existingBarcodes = state.products.map((p) => p.barcode).filter(Boolean) as string[];
      const product = normalizeProduct({
        ...source,
        id: uid(),
        imei: undefined,
        barcode: generateBarcode(existingBarcodes),
        quantity: 0,
        isDeleted: false,
        createdAt: now().split("T")[0],
        updatedAt: now(),
      });
      return {
        ...state,
        products: [...state.products, product],
        auditLogs: [
          log("Product", "DUPLICATE", `Duplicated from ${productDisplayName(source)}`, meta, product.id),
          ...state.auditLogs,
        ],
      };
    }

    case "BULK_ARCHIVE": {
      const { productIds, meta } = action.payload;
      return {
        ...state,
        products: state.products.map((p) =>
          productIds.includes(p.id) ? { ...p, isDeleted: true, updatedAt: now() } : p
        ),
        auditLogs: [
          log("Product", "BULK_ARCHIVE", `Archived ${productIds.length} products`, meta),
          ...state.auditLogs,
        ],
      };
    }

    case "BULK_RESTORE": {
      const { productIds, meta } = action.payload;
      return {
        ...state,
        products: state.products.map((p) =>
          productIds.includes(p.id) ? { ...p, isDeleted: false, updatedAt: now() } : p
        ),
        auditLogs: [
          log("Product", "BULK_RESTORE", `Restored ${productIds.length} products`, meta),
          ...state.auditLogs,
        ],
      };
    }

    case "BULK_DELETE": {
      const { productIds, meta } = action.payload;
      for (const id of productIds) {
        const product = state.products.find((p) => p.id === id);
        if (product && productHasHistory(state, product)) {
          throw new Error(`Cannot delete ${productDisplayName(product)} — has transaction history`);
        }
      }
      return {
        ...state,
        products: state.products.map((p) =>
          productIds.includes(p.id) ? { ...p, isDeleted: true, updatedAt: now() } : p
        ),
        auditLogs: [
          log("Product", "BULK_DELETE", `Archived ${productIds.length} products`, meta),
          ...state.auditLogs,
        ],
      };
    }

    case "BULK_UPDATE_SUPPLIER": {
      const { productIds, supplier, meta } = action.payload;
      return {
        ...state,
        products: state.products.map((p) =>
          productIds.includes(p.id) ? { ...p, supplier, updatedAt: now() } : p
        ),
        auditLogs: [
          log("Product", "BULK_UPDATE", `Updated supplier to ${supplier} for ${productIds.length} products`, meta),
          ...state.auditLogs,
        ],
      };
    }

    case "BULK_UPDATE_PRICES": {
      const { productIds, purchasePrice, sellingPrice, meta } = action.payload;
      return {
        ...state,
        products: state.products.map((p) => {
          if (!productIds.includes(p.id)) return p;
          return {
            ...p,
            ...(purchasePrice !== undefined ? { purchasePrice } : {}),
            ...(sellingPrice !== undefined ? { sellingPrice } : {}),
            updatedAt: now(),
          };
        }),
        auditLogs: [
          log("Product", "BULK_UPDATE", `Updated prices for ${productIds.length} products`, meta),
          ...state.auditLogs,
        ],
      };
    }

    case "ADD_CUSTOMER": {
      const { meta, ...payload } = action.payload;
      const customer = {
        ...payload,
        id: uid(),
        totalPurchases: 0,
        outstandingBalance: 0,
        createdAt: now().split("T")[0],
      };
      return {
        ...state,
        customers: [...state.customers, customer],
        auditLogs: [log("Customer", "CREATE", `Added customer ${customer.name}`, meta), ...state.auditLogs],
      };
    }

    case "ADD_SUPPLIER": {
      const id = (action.payload as NewSupplierInput & { id?: string }).id ?? uid();
      const { meta, ...payload } = action.payload;
      const supplier = {
        ...payload,
        id,
        outstandingBalance: 0,
        createdAt: now().split("T")[0],
      };
      return {
        ...state,
        suppliers: [...state.suppliers, supplier],
        auditLogs: [log("Supplier", "CREATE", `Added supplier ${supplier.name}`, meta), ...state.auditLogs],
      };
    }

    case "CREATE_SALE": {
      const input = action.payload;
      if (!input.items.length) throw new Error("Add at least one product to the sale");

      let products = state.products;
      const saleItems: AppState["sales"][0]["items"] = [];
      let subtotal = 0;

      for (const item of input.items) {
        const product = products.find((p) => p.id === item.productId);
        if (!product) throw new Error("Selected product no longer exists in inventory");
        if (product.isDeleted) throw new Error(`Cannot sell archived product: ${productDisplayName(product)}`);
        if (item.quantity <= 0) throw new Error("Quantity must be at least 1");
        if (product.quantity < item.quantity) {
          throw new Error(`Insufficient stock for ${productDisplayName(product)} (only ${product.quantity} left)`);
        }

        const prevQty = product.quantity;
        products = products.map((p) =>
          p.id === item.productId
            ? { ...p, quantity: p.quantity - item.quantity, updatedAt: now() }
            : p
        );

        const unitPrice = item.unitPrice ?? product.sellingPrice;
        if (unitPrice <= 0) {
          throw new Error(`Enter a sale price for ${productDisplayName(product)}`);
        }
        const lineDiscount = item.discount ?? 0;
        const lineTotal = unitPrice * item.quantity - lineDiscount;
        subtotal += lineTotal;
        saleItems.push({
          productId: product.id,
          name: productDisplayName(product),
          quantity: item.quantity,
          price: unitPrice,
        });
      }

      const discount = input.discount ?? 0;
      const tax = input.tax ?? 0;
      const total = Math.max(0, subtotal - discount + tax);
      const paidAmount = isCreditMethod(input.paymentMethod)
        ? 0
        : Math.min(Math.max(0, input.paidAmount), total);
      const dueAmount = total - paidAmount;
      const saleNum = (state.counters?.sale ?? 0) + 1;
      const invoiceNumber = `INV-${String(saleNum).padStart(5, "0")}`;

      let customers = [...state.customers];
      const customerName = input.customerName.trim() || "Walk-in Customer";
      const customerPhone = input.customerPhone.trim() || "0000000000";

      if (input.customerId) {
        customers = customers.map((c) =>
          c.id === input.customerId
            ? {
                ...c,
                totalPurchases: c.totalPurchases + total,
                outstandingBalance: c.outstandingBalance + dueAmount,
              }
            : c
        );
      } else if (dueAmount > 0) {
        const existing = customers.find((c) => c.phone === customerPhone);
        if (existing) {
          customers = customers.map((c) =>
            c.id === existing.id
              ? {
                  ...c,
                  totalPurchases: c.totalPurchases + total,
                  outstandingBalance: c.outstandingBalance + dueAmount,
                }
              : c
          );
        } else {
          customers.push({
            id: uid(),
            name: customerName,
            phone: customerPhone,
            totalPurchases: total,
            outstandingBalance: dueAmount,
            createdAt: now().split("T")[0],
          });
        }
      }

      const payment = applyPayment(
        state,
        paidAmount,
        input.paymentMethod,
        `Sale ${invoiceNumber}`
      );

      const sale = {
        id: uid(),
        invoiceNumber,
        customerName,
        customerPhone,
        items: saleItems,
        subtotal,
        discount,
        tax,
        total,
        paidAmount,
        dueAmount,
        paymentMethod: input.paymentMethod,
        paymentStatus: paymentStatus(total, paidAmount),
        createdAt: now(),
      };

      const stockRecords = input.items.map((item) => {
        const product = state.products.find((p) => p.id === item.productId)!;
        return {
          id: uid(),
          productId: item.productId,
          action: "SALE" as const,
          adjustmentType: "DECREASE" as const,
          quantity: item.quantity,
          previousQty: product.quantity,
          newQty: product.quantity - item.quantity,
          reference: invoiceNumber,
          createdAt: now(),
        };
      });

      return {
        ...state,
        ...payment,
        products,
        customers,
        sales: [sale, ...state.sales],
        stockHistory: [...stockRecords, ...state.stockHistory],
        counters: { ...state.counters, sale: saleNum },
        auditLogs: [log("Sale", "CREATE", `Created ${invoiceNumber}`, input.meta), ...state.auditLogs],
      };
    }

    case "DELETE_SALE": {
      const { saleId, meta } = action.payload;
      const sale = state.sales.find((s) => s.id === saleId);
      if (!sale) throw new Error("Sale not found");

      let products = state.products;
      const stockRecords: AppState["stockHistory"] = [];

      for (const item of sale.items) {
        if (!item.productId) continue;
        const product = products.find((p) => p.id === item.productId);
        if (!product) continue;
        const prevQty = product.quantity;
        const newQty = prevQty + item.quantity;
        products = products.map((p) =>
          p.id === item.productId ? { ...p, quantity: newQty, updatedAt: now() } : p
        );
        stockRecords.push({
          id: uid(),
          productId: item.productId,
          action: "RETURN",
          adjustmentType: "INCREASE",
          reason: "RETURNED",
          quantity: item.quantity,
          previousQty: prevQty,
          newQty,
          reference: sale.invoiceNumber,
          notes: `Sale deleted: ${sale.invoiceNumber}`,
          createdAt: now(),
        });
      }

      const customers = state.customers.map((c) => {
        if (c.phone !== sale.customerPhone) return c;
        return {
          ...c,
          totalPurchases: Math.max(0, c.totalPurchases - sale.total),
          outstandingBalance: Math.max(0, c.outstandingBalance - sale.dueAmount),
        };
      });

      const payment = applyPayment(
        state,
        -sale.paidAmount,
        sale.paymentMethod,
        `Reversal: ${sale.invoiceNumber}`
      );

      return {
        ...state,
        ...payment,
        products,
        customers,
        sales: state.sales.filter((s) => s.id !== saleId),
        stockHistory: [...stockRecords, ...state.stockHistory],
        auditLogs: [
          log("Sale", "DELETE", `Deleted ${sale.invoiceNumber}`, meta, saleId),
          ...state.auditLogs,
        ],
      };
    }

    case "CREATE_PURCHASE": {
      const input = action.payload;
      if (!input.items.length) throw new Error("Add at least one item to the purchase");

      const supplier = state.suppliers.find((s) => s.id === input.supplierId);
      if (!supplier) throw new Error("Supplier not found — add a supplier first");

      let products = state.products;
      const purchaseItems: AppState["purchases"][0]["items"] = [];
      let subtotal = 0;
      const stockRecords: AppState["stockHistory"] = [];

      for (const item of input.items) {
        if (!item.name?.trim() && !item.brand) throw new Error("Each item needs a product name");
        if (item.quantity <= 0) throw new Error("Quantity must be at least 1");
        if (item.unitPrice < 0) throw new Error("Unit price cannot be negative");

        const lineTotal = item.unitPrice * item.quantity;
        subtotal += lineTotal;
        const itemName = item.name?.trim() || `${item.brand} ${item.model}`;
        purchaseItems.push({
          name: itemName,
          quantity: item.quantity,
          price: item.unitPrice,
          imei: item.imei,
        });

        if (item.productId) {
          const target = products.find((p) => p.id === item.productId);
          if (!target) throw new Error(`Product not found for restock: ${itemName}`);
          const prevQty = target.quantity;
          const newQty = prevQty + item.quantity;
          products = products.map((p) =>
            p.id === item.productId
              ? {
                  ...p,
                  quantity: newQty,
                  purchasePrice: item.unitPrice,
                  ...(item.sellingPrice !== undefined ? { sellingPrice: item.sellingPrice } : {}),
                  updatedAt: now(),
                }
              : p
          );
          stockRecords.push({
            id: uid(),
            productId: item.productId,
            action: "RESTOCK",
            adjustmentType: "INCREASE",
            reason: "PURCHASE",
            quantity: item.quantity,
            previousQty: prevQty,
            newQty,
            createdAt: now(),
          });
        } else if (item.brand && item.model) {
          const existing = products.find(
            (p) =>
              p.brand === item.brand &&
              p.model === item.model &&
              (!item.imei || !p.imei || p.imei === item.imei)
          );
          if (existing) {
            const prevQty = existing.quantity;
            const newQty = prevQty + item.quantity;
            products = products.map((p) =>
              p.id === existing.id
                ? {
                    ...p,
                    quantity: newQty,
                    purchasePrice: item.unitPrice,
                    ...(item.sellingPrice !== undefined ? { sellingPrice: item.sellingPrice } : {}),
                    supplier: supplier.name,
                    updatedAt: now(),
                  }
                : p
            );
            stockRecords.push({
              id: uid(),
              productId: existing.id,
              action: "RESTOCK",
              adjustmentType: "INCREASE",
              reason: "PURCHASE",
              quantity: item.quantity,
              previousQty: prevQty,
              newQty,
              createdAt: now(),
            });
          } else {
            const existingBarcodes = products.map((p) => p.barcode).filter(Boolean) as string[];
            const newId = uid();
            products = [
              ...products,
              normalizeProduct({
                id: newId,
                brand: item.brand,
                model: item.model,
                condition: "BRAND_NEW",
                purchasePrice: item.unitPrice,
                sellingPrice: item.sellingPrice ?? 0,
                quantity: item.quantity,
                lowStockThreshold: 2,
                images: [],
                accessories: [],
                imei: item.imei,
                supplier: supplier.name,
                barcode: generateBarcode(existingBarcodes),
                isDeleted: false,
                createdAt: now().split("T")[0],
                updatedAt: now(),
              }),
            ];
            stockRecords.push({
              id: uid(),
              productId: newId,
              action: "PURCHASE",
              adjustmentType: "INCREASE",
              reason: "PURCHASE",
              quantity: item.quantity,
              previousQty: 0,
              newQty: item.quantity,
              createdAt: now(),
            });
          }
        }
      }

      const tax = input.tax ?? 0;
      const total = subtotal + tax;
      const paidAmount = isCreditMethod(input.paymentMethod)
        ? 0
        : Math.min(Math.max(0, input.paidAmount), total);
      const dueAmount = total - paidAmount;
      const purNum = (state.counters?.purchase ?? 0) + 1;
      const invoiceNumber = `PUR-${String(purNum).padStart(5, "0")}`;

      const suppliers = state.suppliers.map((s) =>
        s.id === input.supplierId
          ? { ...s, outstandingBalance: s.outstandingBalance + dueAmount }
          : s
      );

      const payment = applyPayment(
        state,
        -paidAmount,
        input.paymentMethod,
        `Purchase ${invoiceNumber}`
      );

      const purchase = {
        id: uid(),
        invoiceNumber,
        supplierName: supplier.name,
        items: purchaseItems,
        subtotal,
        tax,
        total,
        paidAmount,
        dueAmount,
        paymentMethod: input.paymentMethod,
        paymentStatus: paymentStatus(total, paidAmount),
        createdAt: now(),
      };

      return {
        ...state,
        ...payment,
        products,
        suppliers,
        purchases: [purchase, ...state.purchases],
        stockHistory: [...stockRecords, ...state.stockHistory],
        counters: { ...state.counters, purchase: purNum },
        auditLogs: [log("Purchase", "CREATE", `Created ${invoiceNumber}`, input.meta), ...state.auditLogs],
      };
    }

    case "DELETE_PURCHASE": {
      const { purchaseId, meta } = action.payload;
      const purchase = state.purchases.find((p) => p.id === purchaseId);
      if (!purchase) throw new Error("Purchase not found");

      let products = state.products;
      const stockRecords: AppState["stockHistory"] = [];

      for (const item of purchase.items) {
        const product = findProductForPurchaseItem(products, item);
        if (!product) continue;
        if (product.quantity < item.quantity) {
          throw new Error(
            `Cannot delete purchase — insufficient stock for ${item.name} (only ${product.quantity} left)`
          );
        }
        const prevQty = product.quantity;
        const newQty = prevQty - item.quantity;
        products = products.map((p) =>
          p.id === product.id ? { ...p, quantity: newQty, updatedAt: now() } : p
        );
        stockRecords.push({
          id: uid(),
          productId: product.id,
          action: "ADJUSTMENT",
          adjustmentType: "DECREASE",
          reason: "MANUAL_ADJUSTMENT",
          quantity: item.quantity,
          previousQty: prevQty,
          newQty,
          reference: purchase.invoiceNumber,
          notes: `Purchase deleted: ${purchase.invoiceNumber}`,
          createdAt: now(),
        });
      }

      const suppliers = state.suppliers.map((s) =>
        s.name === purchase.supplierName
          ? { ...s, outstandingBalance: Math.max(0, s.outstandingBalance - purchase.dueAmount) }
          : s
      );

      const payment = applyPayment(
        state,
        purchase.paidAmount,
        purchase.paymentMethod ?? "CASH",
        `Reversal: ${purchase.invoiceNumber}`
      );

      return {
        ...state,
        ...payment,
        products,
        suppliers,
        purchases: state.purchases.filter((p) => p.id !== purchaseId),
        stockHistory: [...stockRecords, ...state.stockHistory],
        auditLogs: [
          log("Purchase", "DELETE", `Deleted ${purchase.invoiceNumber}`, meta, purchaseId),
          ...state.auditLogs,
        ],
      };
    }

    case "ADD_EXPENSE": {
      const input = action.payload;
      const payment = applyPayment(
        state,
        -input.amount,
        input.paymentMethod,
        input.description
      );
      const expense = {
        id: uid(),
        category: input.category,
        amount: input.amount,
        description: input.description,
        paymentMethod: input.paymentMethod,
        date: input.date ?? now().split("T")[0],
      };
      return {
        ...state,
        ...payment,
        expenses: [expense, ...state.expenses],
        auditLogs: [log("Expense", "CREATE", input.description, input.meta), ...state.auditLogs],
      };
    }

    case "DELETE_EXPENSE": {
      const { expenseId, meta } = action.payload;
      const expense = state.expenses.find((e) => e.id === expenseId);
      if (!expense) throw new Error("Expense not found");

      const payment = applyPayment(
        state,
        expense.amount,
        expense.paymentMethod,
        `Reversal: ${expense.description}`
      );

      return {
        ...state,
        ...payment,
        expenses: state.expenses.filter((e) => e.id !== expenseId),
        auditLogs: [
          log("Expense", "DELETE", `Deleted ${expense.description}`, meta, expenseId),
          ...state.auditLogs,
        ],
      };
    }

    case "CASH_TRANSFER": {
      const { type, amount, description, meta } = action.payload;
      if (amount <= 0) throw new Error("Amount must be positive");

      if (type === "CASH_IN") {
        const p = applyPayment(state, amount, "CASH", description);
        return { ...state, ...p, auditLogs: [log("Cash", type, description, meta), ...state.auditLogs] };
      }
      if (type === "CASH_OUT") {
        if (state.cashBalance < amount) throw new Error("Insufficient cash");
        const p = applyPayment(state, -amount, "CASH", description);
        return { ...state, ...p, auditLogs: [log("Cash", type, description, meta), ...state.auditLogs] };
      }
      if (type === "BANK_DEPOSIT") {
        if (state.cashBalance < amount) throw new Error("Insufficient cash for deposit");
        const cashOut = applyPayment(state, -amount, "CASH", `Deposit: ${description}`);
        const interim = { ...state, ...cashOut };
        const bankIn = applyPayment(interim, amount, "BANK", description);
        return { ...state, ...cashOut, ...bankIn, auditLogs: [log("Bank", type, description, meta), ...state.auditLogs] };
      }
      if (type === "BANK_WITHDRAWAL") {
        if (state.bankBalance < amount) throw new Error("Insufficient bank balance");
        const bankOut = applyPayment(state, -amount, "BANK", description);
        const interim = { ...state, ...bankOut };
        const cashIn = applyPayment(interim, amount, "CASH", `Withdrawal: ${description}`);
        return { ...state, ...bankOut, ...cashIn, auditLogs: [log("Bank", type, description, meta), ...state.auditLogs] };
      }
      if (type === "TRANSFER") {
        if (state.cashBalance < amount) throw new Error("Insufficient cash");
        const p = applyPayment(state, -amount, "CASH", description);
        return { ...state, ...p, auditLogs: [log("Transfer", type, description, meta), ...state.auditLogs] };
      }
      return state;
    }

    case "RECORD_CUSTOMER_PAYMENT": {
      const { customerId, amount, method, meta } = action.payload;
      const customer = state.customers.find((c) => c.id === customerId);
      if (!customer) throw new Error("Customer not found");
      const pay = Math.min(amount, customer.outstandingBalance);
      const customers = state.customers.map((c) =>
        c.id === customerId
          ? { ...c, outstandingBalance: c.outstandingBalance - pay }
          : c
      );
      const payment = applyPayment(state, pay, method, `Payment from ${customer.name}`);
      return {
        ...state,
        ...payment,
        customers,
        auditLogs: [log("Customer", "PAYMENT", `Received ${pay} from ${customer.name}`, meta), ...state.auditLogs],
      };
    }

    case "RECORD_SUPPLIER_PAYMENT": {
      const { supplierId, amount, method, meta } = action.payload;
      const supplier = state.suppliers.find((s) => s.id === supplierId);
      if (!supplier) throw new Error("Supplier not found");
      const pay = Math.min(amount, supplier.outstandingBalance);
      const suppliers = state.suppliers.map((s) =>
        s.id === supplierId
          ? { ...s, outstandingBalance: s.outstandingBalance - pay }
          : s
      );
      const payment = applyPayment(state, -pay, method, `Payment to ${supplier.name}`);
      return {
        ...state,
        ...payment,
        suppliers,
        auditLogs: [log("Supplier", "PAYMENT", `Paid ${pay} to ${supplier.name}`, meta), ...state.auditLogs],
      };
    }

    case "ADD_REPAIR": {
      const input = action.payload;
      const repair = {
        id: uid(),
        customerName: input.customerName,
        device: input.device,
        imei: input.imei,
        issue: input.issue,
        technician: input.technician,
        repairCost: input.repairCost,
        partsUsed: input.partsUsed ?? [],
        status: "PENDING" as const,
        createdAt: now(),
      };
      const payment =
        input.repairCost > 0
          ? applyPayment(state, input.repairCost, "CASH", `Repair — ${input.customerName}`)
          : {
              cashBalance: state.cashBalance,
              bankBalance: state.bankBalance,
              cashTransactions: state.cashTransactions,
              bankTransactions: state.bankTransactions,
            };
      return {
        ...state,
        ...payment,
        repairs: [repair, ...state.repairs],
        auditLogs: [log("Repair", "CREATE", `New repair for ${input.customerName}`, input.meta), ...state.auditLogs],
      };
    }

    case "DELETE_REPAIR": {
      const { repairId, meta } = action.payload;
      const repair = state.repairs.find((r) => r.id === repairId);
      if (!repair) throw new Error("Repair not found");

      const payment =
        repair.repairCost > 0
          ? applyPayment(
              state,
              -repair.repairCost,
              "CASH",
              `Reversal: Repair — ${repair.customerName}`
            )
          : {
              cashBalance: state.cashBalance,
              bankBalance: state.bankBalance,
              cashTransactions: state.cashTransactions,
              bankTransactions: state.bankTransactions,
            };

      return {
        ...state,
        ...payment,
        repairs: state.repairs.filter((r) => r.id !== repairId),
        auditLogs: [
          log("Repair", "DELETE", `Deleted repair for ${repair.customerName}`, meta, repairId),
          ...state.auditLogs,
        ],
      };
    }

    case "DELETE_CUSTOMER": {
      const { customerId, meta } = action.payload;
      const customer = state.customers.find((c) => c.id === customerId);
      if (!customer) throw new Error("Customer not found");
      if (customer.outstandingBalance > 0) {
        throw new Error("Cannot delete customer with outstanding balance");
      }

      return {
        ...state,
        customers: state.customers.filter((c) => c.id !== customerId),
        auditLogs: [
          log("Customer", "DELETE", `Deleted ${customer.name}`, meta, customerId),
          ...state.auditLogs,
        ],
      };
    }

    case "DELETE_SUPPLIER": {
      const { supplierId, meta } = action.payload;
      const supplier = state.suppliers.find((s) => s.id === supplierId);
      if (!supplier) throw new Error("Supplier not found");
      if (supplier.outstandingBalance > 0) {
        throw new Error("Cannot delete supplier with outstanding balance");
      }

      return {
        ...state,
        suppliers: state.suppliers.filter((s) => s.id !== supplierId),
        auditLogs: [
          log("Supplier", "DELETE", `Deleted ${supplier.name}`, meta, supplierId),
          ...state.auditLogs,
        ],
      };
    }

    default:
      return state;
  }
}
