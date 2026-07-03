"use client";

import { useSyncExternalStore } from "react";
import { MEDIA_QUERIES } from "@/lib/responsive";

function subscribeToMediaQuery(query: string, onStoreChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getMediaQuerySnapshot(query: string) {
  return window.matchMedia(query).matches;
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onStoreChange) => subscribeToMediaQuery(query, onStoreChange),
    () => getMediaQuerySnapshot(query),
    () => false,
  );
}

export type ScreenTier = "mobile" | "tablet" | "laptop" | "desktop" | "wide";

export function useBreakpoint() {
  const isMobile = useMediaQuery(MEDIA_QUERIES.mobile);
  const isTablet = useMediaQuery(MEDIA_QUERIES.tablet);
  const isLaptop = useMediaQuery(MEDIA_QUERIES.laptop);
  const isDesktop = useMediaQuery(MEDIA_QUERIES.desktop);
  const isWide = useMediaQuery(MEDIA_QUERIES.wide);
  const isTabletUp = useMediaQuery(MEDIA_QUERIES.tabletUp);
  const isLaptopUp = useMediaQuery(MEDIA_QUERIES.laptopUp);
  const isDesktopUp = useMediaQuery(MEDIA_QUERIES.desktopUp);
  const isBelowLaptop = useMediaQuery(MEDIA_QUERIES.belowLaptop);

  const tier: ScreenTier = isWide
    ? "wide"
    : isDesktop
      ? "desktop"
      : isLaptop
        ? "laptop"
        : isTablet
          ? "tablet"
          : "mobile";

  return {
    tier,
    isMobile,
    isTablet,
    isLaptop,
    isDesktopScreen: isDesktop,
    isWide,
    isTabletUp,
    isLaptopUp,
    isDesktopUp,
    isBelowLaptop,
  };
}
