"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Truck,
  Users,
  Building2,
  Receipt,
  BookOpen,
  Wallet,
  Shield,
  Wrench,
  BarChart3,
  Bell,
  Settings,
  ChevronLeft,
  Smartphone,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BRAND, NAV_ITEMS } from "@/lib/constants";
import { useAppStore } from "@/lib/store/app-store";

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Truck,
  Users,
  Building2,
  Receipt,
  BookOpen,
  Wallet,
  Shield,
  Wrench,
  BarChart3,
  Bell,
  Settings,
};

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  const pathname = usePathname();
  const { notifications } = useAppStore();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const renderNav = (showLabels: boolean) => (
    <nav className="flex-1 space-y-0.5 overflow-y-auto p-2 tab:space-y-1 tab:p-3">
      {NAV_ITEMS.map((item) => {
        const Icon = iconMap[item.icon];
        const isActive =
          pathname === item.href || pathname.startsWith(item.href + "/");
        const showBadge = item.href === "/notifications" && unreadCount > 0;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onMobileClose}
            className={cn(
              "group relative flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            )}
          >
            {isActive && showLabels && (
              <motion.div
                layoutId="sidebar-active"
                className="absolute inset-0 rounded-xl bg-emerald-500/10"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <Icon className="relative h-5 w-5 shrink-0" />
            {showLabels && (
              <span className="relative flex-1 truncate">{item.label}</span>
            )}
            {showBadge && showLabels && (
              <span className="relative flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  const renderHeader = (showLabels: boolean, showClose: boolean) => (
    <div className="flex h-14 min-h-[56px] items-center justify-between border-b border-zinc-200/50 px-3 tab:h-16 tab:px-4 dark:border-zinc-800/50">
      <Link
        href="/dashboard"
        className="flex min-w-0 items-center gap-2.5 tab:gap-3"
        onClick={onMobileClose}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/30 transition-transform duration-200 group-hover:scale-105">
          <Smartphone className="h-5 w-5 text-white" />
        </div>
        {showLabels && (
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-bold tracking-tight">
              {BRAND.name}
            </span>
            <span className="truncate text-[10px] text-zinc-500">
              {BRAND.tagline}
            </span>
          </div>
        )}
      </Link>
      {showClose && (
        <button
          type="button"
          onClick={onMobileClose}
          aria-label="Close menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 lap:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  );

  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onMobileClose}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lap:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 260 }}
        className="fixed left-0 top-0 z-50 hidden h-[100dvh] flex-col border-r border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80 lap:flex"
      >
        {renderHeader(!collapsed, false)}
        {renderNav(!collapsed)}
        <div className="border-t border-zinc-200/50 p-3 dark:border-zinc-800/50">
          <button
            type="button"
            onClick={onToggle}
            className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-500 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <ChevronLeft
              className={cn(
                "h-4 w-4 transition-transform duration-300",
                collapsed && "rotate-180"
              )}
            />
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </motion.aside>

      {/* Mobile / tablet drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed left-0 top-0 z-50 flex h-[100dvh] w-[min(300px,88vw)] flex-col border-r border-zinc-200/80 bg-white/98 shadow-2xl backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/98 lap:hidden"
          >
            {renderHeader(true, true)}
            {renderNav(true)}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
