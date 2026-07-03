import type { AppState } from "./types";

export const INITIAL_STATE: AppState = {
  products: [],
  customers: [],
  suppliers: [],
  sales: [],
  purchases: [],
  expenses: [],
  warranties: [],
  repairs: [],
  cashBalance: 0,
  bankBalance: 0,
  cashTransactions: [],
  bankTransactions: [],
  auditLogs: [],
  stockHistory: [],
  counters: { sale: 0, purchase: 0 },
};
