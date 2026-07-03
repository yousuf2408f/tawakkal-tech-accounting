"use client";

import { useState } from "react";
import { Menu, Bell, LogOut, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { GlobalSearch } from "@/components/layout/global-search";
import { useAppStore } from "@/lib/store/app-store";
import Link from "next/link";
import { signOut } from "next-auth/react";

interface HeaderProps {
  onMenuClick: () => void;
  sidebarCollapsed: boolean;
}

export function Header({ onMenuClick }: HeaderProps) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { notifications } = useAppStore();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/login", redirect: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80">
      {mobileSearchOpen && (
        <div className="flex items-center gap-2 border-b border-zinc-200/50 px-3 py-2 lap:hidden dark:border-zinc-800/50">
          <GlobalSearch
            className="max-w-none flex-1"
            autoFocus
            onResultSelect={() => setMobileSearchOpen(false)}
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 shrink-0 rounded-xl"
            onClick={() => setMobileSearchOpen(false)}
            aria-label="Close search"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      )}

      <div className="flex h-14 min-h-[56px] items-center justify-between gap-2 px-3 tab:h-16 tab:gap-3 tab:px-4 desk:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2 tab:gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
            className="h-11 w-11 shrink-0 rounded-xl lap:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="hidden min-w-0 flex-1 lap:block lap:max-w-md desk:max-w-lg wide:max-w-xl">
            <GlobalSearch />
          </div>

          {!mobileSearchOpen && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileSearchOpen(true)}
              className="h-11 w-11 shrink-0 rounded-xl lap:hidden"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </Button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5 tab:gap-1.5 desk:gap-2">
          <ThemeToggle />
          <Link href="/notifications">
            <Button
              variant="ghost"
              size="icon"
              className="relative h-11 w-11 rounded-xl"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Button>
          </Link>
          <div className="hidden items-center gap-2 border-l border-zinc-200 pl-2 tab:flex tab:gap-3 tab:pl-3 dark:border-zinc-800">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 text-xs font-bold text-white">
              AD
            </div>
            <div className="hidden min-w-0 desk:block">
              <p className="truncate text-sm font-medium">Admin User</p>
              <p className="text-xs text-zinc-500">Owner</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 rounded-xl text-zinc-500"
            aria-label="Sign out"
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
