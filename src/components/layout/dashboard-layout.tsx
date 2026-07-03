"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { StoreErrorBanner } from "@/components/layout/store-error-banner";
import { AppStoreProvider } from "@/lib/store/app-store";
import { cn } from "@/lib/utils";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <AppStoreProvider>
    <div className="min-h-[100dvh] overflow-x-hidden bg-zinc-50 dark:bg-zinc-950">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-40 -top-40 h-60 w-60 rounded-full bg-emerald-500/5 blur-3xl tab:h-80 tab:w-80" />
        <div className="absolute -right-40 top-1/3 h-60 w-60 rounded-full bg-emerald-500/5 blur-3xl tab:h-80 tab:w-80" />
      </div>

      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div
        className={cn(
          "relative flex min-h-[100dvh] min-w-0 flex-col transition-[margin] duration-300 ease-out",
          sidebarCollapsed ? "lap:ml-[72px]" : "lap:ml-[260px]"
        )}
      >
        <Header
          onMenuClick={() => setMobileOpen(true)}
          sidebarCollapsed={sidebarCollapsed}
        />
        <main
          className="mx-auto w-full min-w-0 max-w-[1800px] flex-1"
          style={{
            padding: "var(--page-py) var(--page-px)",
            paddingBottom: "max(var(--page-py), env(safe-area-inset-bottom))",
          }}
        >
          {children}
        </main>
      </div>
      <StoreErrorBanner />
    </div>
    </AppStoreProvider>
  );
}
