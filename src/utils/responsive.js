/**
 * Responsive Breakpoint Utilities
 * 
 * This file provides helper functions and constants for working with
 * Material-UI breakpoints in a consistent way across the application.
 */

// Breakpoint values (matching theme.js)
export const BREAKPOINTS = {
  xs: 0,      // Mobile devices (0-599px)
  sm: 600,    // Tablets portrait (600-959px)
  md: 960,    // Tablets landscape / Small desktops (960-1279px)
  lg: 1280,   // Desktops (1280-1919px)
  xl: 1920    // Large desktops (1920px+)
};

// Device type helpers
export const DEVICE_TYPES = {
  MOBILE: 'mobile',
  TABLET: 'tablet',
  DESKTOP: 'desktop',
  LARGE_DESKTOP: 'large_desktop'
};

/**
 * Get device type based on window width
 * @param {number} width - Window width in pixels
 * @returns {string} Device type
 */
export const getDeviceType = (width) => {
  if (width < BREAKPOINTS.sm) return DEVICE_TYPES.MOBILE;
  if (width < BREAKPOINTS.md) return DEVICE_TYPES.TABLET;
  if (width < BREAKPOINTS.xl) return DEVICE_TYPES.DESKTOP;
  return DEVICE_TYPES.LARGE_DESKTOP;
};

/**
 * Responsive spacing helper
 * Returns spacing values for different breakpoints
 * @param {number} xs - Mobile spacing
 * @param {number} sm - Tablet spacing
 * @param {number} md - Desktop spacing
 * @returns {object} Spacing object for sx prop
 */
export const responsiveSpacing = (xs, sm = xs, md = sm) => ({
  xs,
  sm,
  md
});

/**
 * Responsive font size helper
 * @param {string} xs - Mobile font size
 * @param {string} sm - Tablet font size
 * @param {string} md - Desktop font size
 * @returns {object} Font size object for sx prop
 */
export const responsiveFontSize = (xs, sm = xs, md = sm) => ({
  xs,
  sm,
  md
});

/**
 * Common responsive padding patterns
 */
export const RESPONSIVE_PADDING = {
  // Page container padding
  page: {
    xs: 2,   // 16px
    sm: 2.5, // 20px
    md: 3    // 24px
  },
  // Card padding
  card: {
    xs: 2,   // 16px
    sm: 2.5, // 20px
    md: 3    // 24px
  },
  // Section padding
  section: {
    xs: 1.5, // 12px
    sm: 2,   // 16px
    md: 2.5  // 20px
  },
  // Compact padding
  compact: {
    xs: 1,   // 8px
    sm: 1.5, // 12px
    md: 2    // 16px
  }
};

/**
 * Common responsive margin patterns
 */
export const RESPONSIVE_MARGIN = {
  // Section margin
  section: {
    xs: 2,   // 16px
    sm: 3,   // 24px
    md: 4    // 32px
  },
  // Element margin
  element: {
    xs: 1,   // 8px
    sm: 1.5, // 12px
    md: 2    // 16px
  }
};

/**
 * Responsive grid columns helper
 * @param {number} xs - Mobile columns
 * @param {number} sm - Tablet columns
 * @param {number} md - Desktop columns
 * @param {number} lg - Large desktop columns
 * @returns {object} Grid columns object
 */
export const responsiveColumns = (xs = 12, sm = 6, md = 4, lg = 3) => ({
  xs,
  sm,
  md,
  lg
});

/**
 * Sidebar width constants
 */
export const SIDEBAR_WIDTH = {
  expanded: 260,
  collapsed: 70,
  mobile: 260
};

/**
 * Header height constants
 */
export const HEADER_HEIGHT = {
  mobile: 56,
  desktop: 64
};

/**
 * Common responsive display patterns
 */
export const RESPONSIVE_DISPLAY = {
  // Hide on mobile
  hideOnMobile: {
    xs: 'none',
    sm: 'block'
  },
  // Hide on desktop
  hideOnDesktop: {
    xs: 'block',
    sm: 'none'
  },
  // Show only on mobile
  mobileOnly: {
    xs: 'block',
    sm: 'none'
  },
  // Show only on desktop
  desktopOnly: {
    xs: 'none',
    md: 'block'
  }
};

export default {
  BREAKPOINTS,
  DEVICE_TYPES,
  getDeviceType,
  responsiveSpacing,
  responsiveFontSize,
  RESPONSIVE_PADDING,
  RESPONSIVE_MARGIN,
  responsiveColumns,
  SIDEBAR_WIDTH,
  HEADER_HEIGHT,
  RESPONSIVE_DISPLAY
};
