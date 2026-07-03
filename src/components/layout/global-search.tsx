"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/lib/store/app-store";
import { cn, formatCurrency } from "@/lib/utils";

interface SearchResult {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  href: string;
}

interface GlobalSearchProps {
  className?: string;
  autoFocus?: boolean;
  onResultSelect?: () => void;
}

export function GlobalSearch({
  className,
  autoFocus,
  onResultSelect,
}: GlobalSearchProps) {
  const { state } = useAppStore();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const { products, customers, suppliers, sales } = state;

  const results: SearchResult[] =
    query.length < 2
      ? []
      : [
          ...products
            .filter((p) => !p.isDeleted)
            .filter(
              (p) =>
                p.model.toLowerCase().includes(query.toLowerCase()) ||
                p.brand.toLowerCase().includes(query.toLowerCase()) ||
                p.imei?.includes(query) ||
                p.barcode?.toLowerCase().includes(query.toLowerCase())
            )
            .map((p) => ({
              id: p.id,
              type: "Product",
              title: `${p.brand} ${p.model}`,
              subtitle: p.imei || p.barcode || "",
              href: "/inventory",
            })),
          ...customers
            .filter(
              (c) =>
                c.name.toLowerCase().includes(query.toLowerCase()) ||
                c.phone.includes(query)
            )
            .map((c) => ({
              id: c.id,
              type: "Customer",
              title: c.name,
              subtitle: c.phone,
              href: "/customers",
            })),
          ...suppliers
            .filter((s) =>
              s.name.toLowerCase().includes(query.toLowerCase())
            )
            .map((s) => ({
              id: s.id,
              type: "Supplier",
              title: s.name,
              subtitle: s.phone,
              href: "/suppliers",
            })),
          ...sales
            .filter((s) =>
              s.invoiceNumber.toLowerCase().includes(query.toLowerCase())
            )
            .map((s) => ({
              id: s.id,
              type: "Invoice",
              title: s.invoiceNumber,
              subtitle: `${s.customerName} - ${formatCurrency(s.total)}`,
              href: "/sales",
            })),
        ].slice(0, 8);

  const handleSelect = (href: string) => {
    router.push(href);
    setIsOpen(false);
    setQuery("");
    onResultSelect?.();
  };

  return (
    <div className={cn("relative w-full max-w-md", className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input
          placeholder="Search..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="pl-10 pr-10 text-base tab:text-sm"
          autoFocus={autoFocus}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setIsOpen(false);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {isOpen && results.length > 0 && (
        <div className="absolute top-full z-50 mt-2 max-h-[min(60vh,320px)] w-full overflow-y-auto rounded-xl border border-zinc-200/80 bg-white/95 shadow-xl backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/95">
          {results.map((result) => (
            <button
              key={`${result.type}-${result.id}`}
              type="button"
              onClick={() => handleSelect(result.href)}
              className="flex w-full items-center gap-2 px-3 py-3 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800 sm:gap-3 sm:px-4"
            >
              <span className="shrink-0 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-600 sm:px-2 sm:text-xs">
                {result.type}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{result.title}</p>
                <p className="truncate text-xs text-zinc-500">{result.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      )}
      {isOpen && query.length >= 2 && results.length === 0 && (
        <div className="absolute top-full z-50 mt-2 w-full rounded-xl border border-zinc-200/80 bg-white/95 p-4 text-center text-sm text-zinc-500 shadow-xl backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/95">
          No results found
        </div>
      )}
    </div>
  );
}
