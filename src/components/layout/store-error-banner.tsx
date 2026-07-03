"use client";

import { X } from "lucide-react";
import { useAppStore } from "@/lib/store/app-store";

export function StoreErrorBanner() {
  const { error, clearError } = useAppStore();
  if (!error) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-[100] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-lg dark:border-red-900 dark:bg-red-950 dark:text-red-200">
      <span className="flex-1">{error}</span>
      <button type="button" onClick={clearError} className="shrink-0 rounded-lg p-1 hover:bg-red-100 dark:hover:bg-red-900">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
