"use client";

import { motion } from "framer-motion";
import { Bell, CheckCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store/app-store";
import { formatDateTime } from "@/lib/utils";
import Link from "next/link";

const typeColors: Record<string, "success" | "warning" | "danger" | "info" | "secondary"> = {
  LOW_STOCK: "warning",
  WARRANTY_EXPIRY: "info",
  DUE_PAYMENT: "danger",
  SUPPLIER_PAYMENT: "warning",
  DAILY_CLOSING: "info",
  MONTHLY_REPORT: "secondary",
  SYSTEM: "secondary",
};

export default function NotificationsPage() {
  const { notifications } = useAppStore();
  const unread = notifications.filter((n) => !n.isRead);

  return (
    <PageShell>
      <PageHeader
        title="Notifications"
        description="Alerts for stock, payments, warranties, and daily reminders."
      >
        <Button variant="outline" size="sm" className="w-full tab:w-auto">
          <CheckCheck className="h-4 w-4" />
          Mark All Read
        </Button>
      </PageHeader>

      {unread.length > 0 && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 tab:rounded-2xl tab:p-4">
          <p className="text-xs font-medium text-emerald-700 tab:text-sm dark:text-emerald-400">
            {unread.length} unread notification{unread.length > 1 ? "s" : ""}
          </p>
        </div>
      )}

      <div className="space-y-2 tab:space-y-3">
        {notifications.map((notif, i) => (
          <motion.div
            key={notif.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Link
              href={notif.link || "#"}
              className={`interactive-card flex items-start gap-3 rounded-xl border p-3 transition-all tab:gap-4 tab:rounded-2xl tab:p-4 ${
                notif.isRead
                  ? "border-zinc-200/80 bg-white/50 dark:border-zinc-800/80 dark:bg-zinc-900/50"
                  : "border-emerald-500/20 bg-white/70 shadow-sm dark:bg-zinc-900/70"
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl tab:h-10 tab:w-10 ${
                  notif.isRead
                    ? "bg-zinc-100 dark:bg-zinc-800"
                    : "bg-emerald-500/10"
                }`}
              >
                <Bell
                  className={`h-4 w-4 tab:h-5 tab:w-5 ${
                    notif.isRead ? "text-zinc-400" : "text-emerald-600"
                  }`}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 tab:gap-2">
                  <p className="text-sm font-medium tab:text-base">{notif.title}</p>
                  <Badge variant={typeColors[notif.type] || "secondary"} className="text-[10px]">
                    {notif.type.replace(/_/g, " ")}
                  </Badge>
                  {!notif.isRead && (
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  )}
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-zinc-500 tab:text-sm">
                  {notif.message}
                </p>
                <p className="mt-1.5 text-[11px] text-zinc-400 tab:mt-2 tab:text-xs">
                  {formatDateTime(notif.createdAt)}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </PageShell>
  );
}
