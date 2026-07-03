"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  cell: (item: T) => React.ReactNode;
  className?: string;
  /** Hide row label on mobile card view */
  hideOnMobile?: boolean;
  /** Primary field shown as card title on mobile */
  mobilePrimary?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  className?: string;
  emptyMessage?: string;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  className,
  emptyMessage = "No records found",
}: DataTableProps<T>) {
  const visibleColumns = columns.filter((c) => c.header);
  const actionColumns = columns.filter((c) => !c.header);
  const primaryColumn =
    columns.find((c) => c.mobilePrimary) ?? visibleColumns[0];

  if (data.length === 0) {
    return (
      <div
        className={cn(
          "glass-surface rounded-xl p-8 text-center text-sm text-zinc-500 tab:rounded-2xl",
          className
        )}
      >
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "glass-surface overflow-hidden rounded-xl tab:rounded-2xl",
        className
      )}
    >
      {/* Mobile card layout */}
      <div className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60 lap:hidden">
        {data.map((item) => (
          <div
            key={item.id}
            className="interactive-card space-y-3 p-4"
          >
            {primaryColumn && (
              <div className="min-w-0 border-b border-zinc-100 pb-3 dark:border-zinc-800">
                {primaryColumn.cell(item)}
              </div>
            )}
            <div className="grid grid-cols-1 gap-2.5">
              {visibleColumns
                .filter((col) => col.key !== primaryColumn?.key && !col.hideOnMobile)
                .map((col) => (
                  <div
                    key={col.key}
                    className="flex items-start justify-between gap-3"
                  >
                    <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                      {col.header}
                    </span>
                    <div className="min-w-0 text-right text-sm">
                      {col.cell(item)}
                    </div>
                  </div>
                ))}
            </div>
            {actionColumns.length > 0 && (
              <div className="flex flex-wrap items-center justify-end gap-1 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                {actionColumns.map((col) => (
                  <div key={col.key}>{col.cell(item)}</div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Tablet+ table layout */}
      <div className="table-scroll-wrap hidden lap:block">
        <Table className="min-w-[720px] desk:min-w-full">
          <TableHeader>
            <TableRow className="border-zinc-200/80 hover:bg-transparent dark:border-zinc-800/80">
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={cn(
                    "text-[10px] font-semibold uppercase tracking-wider text-zinc-500 desk:text-xs",
                    col.className
                  )}
                >
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow
                key={item.id}
                className="border-zinc-200/50 transition-colors duration-200 hover:bg-zinc-50/50 dark:border-zinc-800/50 dark:hover:bg-zinc-800/30"
              >
                {columns.map((col) => (
                  <TableCell key={col.key} className={col.className}>
                    {col.cell(item)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
