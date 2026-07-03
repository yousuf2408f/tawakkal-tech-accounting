/** Responsive breakpoints aligned with design spec */
export const BREAKPOINTS = {
  mobile: { min: 320, max: 480 },
  tablet: { min: 481, max: 768 },
  laptop: { min: 769, max: 1024 },
  desktop: { min: 1025, max: 1440 },
  wide: { min: 1441 },
} as const;

export const MEDIA_QUERIES = {
  mobile: `(max-width: ${BREAKPOINTS.mobile.max}px)`,
  tablet: `(min-width: ${BREAKPOINTS.tablet.min}px) and (max-width: ${BREAKPOINTS.tablet.max}px)`,
  laptop: `(min-width: ${BREAKPOINTS.laptop.min}px) and (max-width: ${BREAKPOINTS.laptop.max}px)`,
  desktop: `(min-width: ${BREAKPOINTS.desktop.min}px) and (max-width: ${BREAKPOINTS.desktop.max}px)`,
  wide: `(min-width: ${BREAKPOINTS.wide.min}px)`,
  tabletUp: `(min-width: ${BREAKPOINTS.tablet.min}px)`,
  laptopUp: `(min-width: ${BREAKPOINTS.laptop.min}px)`,
  desktopUp: `(min-width: ${BREAKPOINTS.desktop.min}px)`,
  belowLaptop: `(max-width: ${BREAKPOINTS.tablet.max}px)`,
  belowDesktop: `(max-width: ${BREAKPOINTS.laptop.max}px)`,
} as const;
