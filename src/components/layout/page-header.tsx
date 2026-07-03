"use client";

import { motion } from "framer-motion";

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="flex flex-col gap-3 tab:flex-row tab:items-start tab:justify-between tab:gap-4"
    >
      <div className="min-w-0 flex-1">
        <h1 className="text-xl font-bold tracking-tight tab:text-2xl desk:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400 tab:text-sm">
            {description}
          </p>
        )}
      </div>
      {children && (
        <div className="flex w-full flex-wrap items-center gap-2 tab:w-auto tab:shrink-0 tab:justify-end">
          {children}
        </div>
      )}
    </motion.div>
  );
}
