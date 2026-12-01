/**
 * Color Constants for ServiceBook Portal v1.0.0
 * 
 * This file contains all color constants used throughout the application.
 * Colors are organized by category for easy reference and maintenance.
 */

// Brand Colors
export const BRAND_COLORS = {
  primary: '#1D61E7',
  primaryLight: '#4B8BF5',
  primaryDark: '#1549B8',
  secondary: '#3852B4',
  secondaryLight: '#6B8FF4',
  secondaryDark: '#1E3A8A'
};

// Status Colors
export const STATUS_COLORS = {
  success: '#2E7D32',
  successLight: '#4CAF50',
  successDark: '#1B5E20',
  warning: '#F59E0B',
  warningLight: '#FBB03B',
  warningDark: '#D97706',
  error: '#DC2626',
  errorLight: '#EF4444',
  errorDark: '#B91C1C',
  info: '#0288D1',
  infoLight: '#03A9F4',
  infoDark: '#01579B'
};

// Order Status Colors
export const ORDER_STATUS_COLORS = {
  pending: '#F59E0B',      // Amber/Warning
  processing: '#0288D1',   // Blue/Info
  shipped: '#7C3AED',      // Purple
  delivered: '#2E7D32',    // Green/Success
  cancelled: '#DC2626',    // Red/Error
  refunded: '#6B7280'      // Gray
};

// Payment Status Colors
export const PAYMENT_STATUS_COLORS = {
  pending: '#F59E0B',      // Amber/Warning
  completed: '#2E7D32',    // Green/Success
  failed: '#DC2626',       // Red/Error
  refunded: '#6B7280',     // Gray
  processing: '#0288D1'    // Blue/Info
};

// User Role Colors
export const ROLE_COLORS = {
  admin: '#7C3AED',        // Purple
  seller: '#0288D1',       // Blue
  customer: '#2E7D32'      // Green
};

// Product Status Colors
export const PRODUCT_STATUS_COLORS = {
  active: '#2E7D32',       // Green/Success
  inactive: '#6B7280',     // Gray
  pending: '#F59E0B',      // Amber/Warning
  rejected: '#DC2626',     // Red/Error
  outOfStock: '#DC2626'    // Red/Error
};

// Background Colors (Light Theme)
export const LIGHT_BACKGROUND = {
  default: '#F8F9FA',
  paper: '#FFFFFF',
  hover: '#F3F4F6',
  selected: '#E5E7EB'
};

// Background Colors (Dark Theme)
export const DARK_BACKGROUND = {
  default: '#121212',
  paper: '#1E1E1E',
  hover: '#2C2C2C',
  selected: '#3C3C3C'
};

// Text Colors (Light Theme)
export const LIGHT_TEXT = {
  primary: '#0f172a',
  secondary: '#64748b',
  disabled: '#94a3b8',
  hint: '#cbd5e1'
};

// Text Colors (Dark Theme)
export const DARK_TEXT = {
  primary: '#f1f5f9',
  secondary: '#94a3b8',
  disabled: '#64748b',
  hint: '#475569'
};

// Border Colors (Light Theme)
export const LIGHT_BORDER = {
  default: '#e2e8f0',
  light: '#f1f5f9',
  dark: '#cbd5e1'
};

// Border Colors (Dark Theme)
export const DARK_BORDER = {
  default: '#334155',
  light: '#475569',
  dark: '#1e293b'
};

// Chart Colors (for data visualization)
export const CHART_COLORS = {
  blue: '#0288D1',
  green: '#2E7D32',
  orange: '#FF7F3F',
  purple: '#7C3AED',
  red: '#DC2626',
  yellow: '#F59E0B',
  teal: '#0D9488',
  pink: '#EC4899',
  indigo: '#4F46E5',
  cyan: '#06B6D4'
};

// Chart Color Palette (array for sequential use)
export const CHART_PALETTE = [
  '#0288D1', // Blue
  '#2E7D32', // Green
  '#FF7F3F', // Orange
  '#7C3AED', // Purple
  '#F59E0B', // Yellow
  '#DC2626', // Red
  '#0D9488', // Teal
  '#EC4899', // Pink
  '#4F46E5', // Indigo
  '#06B6D4'  // Cyan
];

// Gradient Colors
export const GRADIENTS = {
  primary: 'linear-gradient(135deg, #1549B8 0%, #1D61E7 100%)',
  secondary: 'linear-gradient(135deg, #1E3A8A 0%, #3852B4 100%)',
  success: 'linear-gradient(135deg, #2E7D32 0%, #4CAF50 100%)',
  warning: 'linear-gradient(135deg, #F59E0B 0%, #FBB03B 100%)',
  error: 'linear-gradient(135deg, #DC2626 0%, #EF4444 100%)',
  info: 'linear-gradient(135deg, #0288D1 0%, #03A9F4 100%)'
};

// Shadow Colors
export const SHADOWS = {
  light: 'rgba(0, 0, 0, 0.05)',
  medium: 'rgba(0, 0, 0, 0.12)',
  dark: 'rgba(0, 0, 0, 0.25)'
};

// Opacity Values
export const OPACITY = {
  hover: 0.04,
  selected: 0.08,
  disabled: 0.38,
  focus: 0.12
};

// Common Color Utilities
export const getStatusColor = (status) => {
  const statusLower = status?.toLowerCase();

  // Order statuses
  if (ORDER_STATUS_COLORS[statusLower]) {
    return ORDER_STATUS_COLORS[statusLower];
  }

  // Payment statuses
  if (PAYMENT_STATUS_COLORS[statusLower]) {
    return PAYMENT_STATUS_COLORS[statusLower];
  }

  // Product statuses
  if (PRODUCT_STATUS_COLORS[statusLower]) {
    return PRODUCT_STATUS_COLORS[statusLower];
  }

  // Generic statuses
  if (STATUS_COLORS[statusLower]) {
    return STATUS_COLORS[statusLower];
  }

  // Default
  return STATUS_COLORS.info;
};

export const getRoleColor = (role) => {
  const roleLower = role?.toLowerCase();
  return ROLE_COLORS[roleLower] || ROLE_COLORS.customer;
};

export const getChartColor = (index) => {
  return CHART_PALETTE[index % CHART_PALETTE.length];
};

// Alpha channel utility
export const addAlpha = (color, alpha) => {
  // Convert hex to rgba
  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// Export all colors as a single object for convenience
export const COLORS = {
  brand: BRAND_COLORS,
  status: STATUS_COLORS,
  orderStatus: ORDER_STATUS_COLORS,
  paymentStatus: PAYMENT_STATUS_COLORS,
  role: ROLE_COLORS,
  productStatus: PRODUCT_STATUS_COLORS,
  lightBackground: LIGHT_BACKGROUND,
  darkBackground: DARK_BACKGROUND,
  lightText: LIGHT_TEXT,
  darkText: DARK_TEXT,
  lightBorder: LIGHT_BORDER,
  darkBorder: DARK_BORDER,
  chart: CHART_COLORS,
  chartPalette: CHART_PALETTE,
  gradients: GRADIENTS,
  shadows: SHADOWS,
  opacity: OPACITY
};

export default COLORS;
