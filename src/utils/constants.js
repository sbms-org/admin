/**
 * Application Constants
 * Centralized constants for the ServiceBook Portal v1.0.0
 */

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  SELLER: 'seller',
  CUSTOMER: 'customer'
};

// User Status
export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  PENDING: 'pending'
};

// Seller Status
export const SELLER_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  ACTIVE: 'active',
  SUSPENDED: 'suspended'
};

// Product Status
export const PRODUCT_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  OUT_OF_STOCK: 'out_of_stock'
};

// Order Status
export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
};

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled'
};

// Payment Methods
export const PAYMENT_METHODS = {
  CHAPA: 'chapa',
  CASH_ON_DELIVERY: 'cash_on_delivery',
  BANK_TRANSFER: 'bank_transfer'
};

// Category Status
export const CATEGORY_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive'
};

// Banner Positions
export const BANNER_POSITIONS = {
  HOME_MAIN: 'home_main',
  HOME_SECONDARY: 'home_secondary',
  CATEGORY_TOP: 'category_top',
  PRODUCT_SIDEBAR: 'product_sidebar'
};

// Banner Link Types
export const BANNER_LINK_TYPES = {
  PRODUCT: 'product',
  CATEGORY: 'category',
  URL: 'url',
  NONE: 'none'
};

// Banner Status
export const BANNER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SCHEDULED: 'scheduled'
};

// Page Status
export const PAGE_STATUS = {
  PUBLISHED: 'published',
  DRAFT: 'draft',
  ARCHIVED: 'archived'
};

// Transaction Status
export const TRANSACTION_STATUS = {
  PENDING: 'pending',
  SUCCESS: 'success',
  FAILED: 'failed',
  REFUNDED: 'refunded'
};

// Activity Types
export const ACTIVITY_TYPES = {
  USER_REGISTERED: 'user_registered',
  SELLER_APPROVED: 'seller_approved',
  SELLER_REJECTED: 'seller_rejected',
  PRODUCT_ADDED: 'product_added',
  PRODUCT_APPROVED: 'product_approved',
  PRODUCT_REJECTED: 'product_rejected',
  ORDER_PLACED: 'order_placed',
  ORDER_SHIPPED: 'order_shipped',
  ORDER_DELIVERED: 'order_delivered',
  ORDER_CANCELLED: 'order_cancelled',
  PAYMENT_RECEIVED: 'payment_received',
  PAYMENT_FAILED: 'payment_failed'
};

// Notification Types
export const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error'
};

export const NOTIFICATION_CATEGORIES = {
  ORDER: 'order',
  PRODUCT: 'product',
  PROMOTION: 'promotion',
  FEATURED: 'featured',
  SUBSCRIPTION: 'subscription',
  SELLER: 'seller',
  SYSTEM: 'system'
};

// Promotion Status
export const PROMOTION_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  ENDED: 'ended',
  CANCELLED: 'cancelled'
};

// Offer Discount Types
export const DISCOUNT_TYPES = {
  PERCENTAGE: 'percentage',
  FIXED: 'fixed'
};

// Date Range Presets
export const DATE_RANGES = {
  TODAY: 'today',
  YESTERDAY: 'yesterday',
  LAST_7_DAYS: 'last_7_days',
  LAST_30_DAYS: 'last_30_days',
  THIS_MONTH: 'this_month',
  LAST_MONTH: 'last_month',
  THIS_YEAR: 'this_year',
  CUSTOM: 'custom'
};

// Chart Periods
export const CHART_PERIODS = {
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly'
};

// Export Formats
export const EXPORT_FORMATS = {
  EXCEL: 'excel',
  PDF: 'pdf',
  CSV: 'csv'
};

// Report Types
export const REPORT_TYPES = {
  SALES: 'sales',
  PRODUCTS: 'products',
  SELLERS: 'sellers',
  USERS: 'users',
  ORDERS: 'orders'
};

// Pagination Defaults
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  LIMIT_OPTIONS: [10, 25, 50, 100]
};

// API Timeouts (milliseconds)
export const API_TIMEOUTS = {
  DEFAULT: 30000,
  UPLOAD: 60000,
  EXPORT: 120000
};

// File Upload Limits
export const UPLOAD_LIMITS = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_IMAGE_SIZE: 2 * 1024 * 1024, // 2MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
};

// Session Settings
export const SESSION = {
  INACTIVITY_TIMEOUT: 30 * 60 * 1000, // 30 minutes in milliseconds
  TOKEN_REFRESH_INTERVAL: 15 * 60 * 1000 // 15 minutes in milliseconds
};

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'adminToken',
  REFRESH_TOKEN: 'adminRefreshToken',
  USER_DATA: 'adminUserData',
  REMEMBER_ME: 'adminRememberMe',
  DARK_MODE: 'adminDarkMode',
  SIDEBAR_STATE: 'adminSidebarState'
};

// Status Badge Colors
export const STATUS_COLORS = {
  pending: 'warning',
  approved: 'success',
  rejected: 'error',
  active: 'success',
  inactive: 'default',
  suspended: 'error',
  confirmed: 'info',
  processing: 'info',
  shipped: 'primary',
  delivered: 'success',
  cancelled: 'error',
  refunded: 'warning',
  completed: 'success',
  failed: 'error',
  out_of_stock: 'error',
  published: 'success',
  draft: 'default',
  archived: 'default',
  scheduled: 'info'
};

// Responsive Breakpoints (matches MUI defaults)
export const BREAKPOINTS = {
  XS: 0,
  SM: 600,
  MD: 900,
  LG: 1200,
  XL: 1536
};

// Sidebar Width
export const SIDEBAR = {
  WIDTH: 280,
  COLLAPSED_WIDTH: 64
};

// Debounce Delays (milliseconds)
export const DEBOUNCE_DELAYS = {
  SEARCH: 500,
  INPUT: 300,
  RESIZE: 200
};

// Currency Settings
export const CURRENCY = {
  CODE: 'ETB',
  SYMBOL: 'Br',
  LOCALE: 'en-ET'
};

// Timezone
export const TIMEZONE = 'Africa/Addis_Ababa';

// Languages
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'am', name: 'Amharic' }
];

// Order Status Transitions (allowed status changes)
export const ORDER_STATUS_TRANSITIONS = {
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.CONFIRMED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.CONFIRMED]: [ORDER_STATUS.PROCESSING, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.PROCESSING]: [ORDER_STATUS.SHIPPED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.SHIPPED]: [ORDER_STATUS.DELIVERED],
  [ORDER_STATUS.DELIVERED]: [ORDER_STATUS.REFUNDED],
  [ORDER_STATUS.CANCELLED]: [],
  [ORDER_STATUS.REFUNDED]: []
};

// Quick Action Types
export const QUICK_ACTIONS = {
  APPROVE_SELLERS: 'approve_sellers',
  APPROVE_PRODUCTS: 'approve_products',
  PENDING_ORDERS: 'pending_orders',
  FAILED_PAYMENTS: 'failed_payments'
};

// Settings Categories
export const SETTINGS_CATEGORIES = {
  GENERAL: 'general',
  PAYMENT: 'payment',
  EMAIL: 'email',
  NOTIFICATIONS: 'notifications',
  SECURITY: 'security'
};

// Email Template Types
export const EMAIL_TEMPLATES = {
  WELCOME: 'welcome',
  ORDER_CONFIRMATION: 'order_confirmation',
  ORDER_SHIPPED: 'order_shipped',
  ORDER_DELIVERED: 'order_delivered',
  SELLER_APPROVED: 'seller_approved',
  SELLER_REJECTED: 'seller_rejected',
  PRODUCT_APPROVED: 'product_approved',
  PRODUCT_REJECTED: 'product_rejected',
  PASSWORD_RESET: 'password_reset'
};

// Chart Colors
export const CHART_COLORS = {
  PRIMARY: '#1976d2',
  SECONDARY: '#dc004e',
  SUCCESS: '#2e7d32',
  WARNING: '#ed6c02',
  ERROR: '#d32f2f',
  INFO: '#0288d1',
  PURPLE: '#9c27b0',
  ORANGE: '#ff9800',
  TEAL: '#009688',
  PINK: '#e91e63'
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  NOT_FOUND: 'The requested resource was not found.',
  UPLOAD_FAILED: 'File upload failed. Please try again.'
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful!',
  LOGOUT_SUCCESS: 'Logged out successfully.',
  SAVE_SUCCESS: 'Changes saved successfully.',
  DELETE_SUCCESS: 'Deleted successfully.',
  UPDATE_SUCCESS: 'Updated successfully.',
  CREATE_SUCCESS: 'Created successfully.',
  UPLOAD_SUCCESS: 'File uploaded successfully.',
  EXPORT_SUCCESS: 'Export completed successfully.'
};

// Validation Rules
export const VALIDATION_RULES = {
  MIN_PASSWORD_LENGTH: 6,
  MAX_PASSWORD_LENGTH: 128,
  MIN_USERNAME_LENGTH: 3,
  MAX_USERNAME_LENGTH: 50,
  MAX_DESCRIPTION_LENGTH: 1000,
  MAX_TITLE_LENGTH: 200,
  MIN_PRICE: 0,
  MAX_PRICE: 999999999
};

// Image Dimensions
export const IMAGE_DIMENSIONS = {
  PRODUCT_THUMBNAIL: { width: 300, height: 300 },
  PRODUCT_LARGE: { width: 800, height: 800 },
  BANNER_MAIN: { width: 1920, height: 600 },
  BANNER_SECONDARY: { width: 600, height: 400 },
  CATEGORY_ICON: { width: 100, height: 100 },
  LOGO: { width: 200, height: 60 }
};

// Table Column Widths
export const TABLE_COLUMN_WIDTHS = {
  CHECKBOX: 50,
  ACTIONS: 120,
  STATUS: 100,
  DATE: 150,
  PRICE: 120,
  IMAGE: 80
};

// Modal Sizes
export const MODAL_SIZES = {
  SMALL: 'sm',
  MEDIUM: 'md',
  LARGE: 'lg',
  EXTRA_LARGE: 'xl'
};

// Loading States
export const LOADING_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error'
};

// Sort Orders
export const SORT_ORDERS = {
  ASC: 'asc',
  DESC: 'desc'
};

// View Modes
export const VIEW_MODES = {
  GRID: 'grid',
  LIST: 'list'
};

// Default Values
export const DEFAULTS = {
  AVATAR_URL: '/assets/images/default-avatar.png',
  PRODUCT_IMAGE: '/assets/images/default-product.png',
  LOGO_URL: '/assets/images/logo.png'
};

export default {
  USER_ROLES,
  USER_STATUS,
  SELLER_STATUS,
  PRODUCT_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHODS,
  CATEGORY_STATUS,
  BANNER_POSITIONS,
  BANNER_LINK_TYPES,
  BANNER_STATUS,
  PAGE_STATUS,
  TRANSACTION_STATUS,
  ACTIVITY_TYPES,
  NOTIFICATION_TYPES,
  NOTIFICATION_CATEGORIES,
  PROMOTION_STATUS,
  DISCOUNT_TYPES,
  DATE_RANGES,
  CHART_PERIODS,
  EXPORT_FORMATS,
  REPORT_TYPES,
  PAGINATION,
  API_TIMEOUTS,
  UPLOAD_LIMITS,
  SESSION,
  STORAGE_KEYS,
  STATUS_COLORS,
  BREAKPOINTS,
  SIDEBAR,
  DEBOUNCE_DELAYS,
  CURRENCY,
  TIMEZONE,
  LANGUAGES,
  ORDER_STATUS_TRANSITIONS,
  QUICK_ACTIONS,
  SETTINGS_CATEGORIES,
  EMAIL_TEMPLATES,
  CHART_COLORS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  VALIDATION_RULES,
  IMAGE_DIMENSIONS,
  TABLE_COLUMN_WIDTHS,
  MODAL_SIZES,
  LOADING_STATES,
  SORT_ORDERS,
  VIEW_MODES,
  DEFAULTS
};
