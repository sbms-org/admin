import { describe, it, expect } from 'vitest';
import {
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
} from './constants';

describe('Constants', () => {
  describe('USER_ROLES', () => {
    it('should have all required user roles', () => {
      expect(USER_ROLES.ADMIN).toBe('admin');
      expect(USER_ROLES.SELLER).toBe('seller');
      expect(USER_ROLES.CUSTOMER).toBe('customer');
    });
  });

  describe('USER_STATUS', () => {
    it('should have all required user statuses', () => {
      expect(USER_STATUS.ACTIVE).toBe('active');
      expect(USER_STATUS.INACTIVE).toBe('inactive');
      expect(USER_STATUS.SUSPENDED).toBe('suspended');
      expect(USER_STATUS.PENDING).toBe('pending');
    });
  });

  describe('SELLER_STATUS', () => {
    it('should have all required seller statuses', () => {
      expect(SELLER_STATUS.PENDING).toBe('pending');
      expect(SELLER_STATUS.APPROVED).toBe('approved');
      expect(SELLER_STATUS.REJECTED).toBe('rejected');
      expect(SELLER_STATUS.ACTIVE).toBe('active');
      expect(SELLER_STATUS.SUSPENDED).toBe('suspended');
    });
  });

  describe('PRODUCT_STATUS', () => {
    it('should have all required product statuses', () => {
      expect(PRODUCT_STATUS.ACTIVE).toBe('active');
      expect(PRODUCT_STATUS.INACTIVE).toBe('inactive');
      expect(PRODUCT_STATUS.PENDING).toBe('pending');
      expect(PRODUCT_STATUS.APPROVED).toBe('approved');
      expect(PRODUCT_STATUS.REJECTED).toBe('rejected');
      expect(PRODUCT_STATUS.OUT_OF_STOCK).toBe('out_of_stock');
    });
  });

  describe('ORDER_STATUS', () => {
    it('should have all required order statuses', () => {
      expect(ORDER_STATUS.PENDING).toBe('pending');
      expect(ORDER_STATUS.CONFIRMED).toBe('confirmed');
      expect(ORDER_STATUS.PROCESSING).toBe('processing');
      expect(ORDER_STATUS.SHIPPED).toBe('shipped');
      expect(ORDER_STATUS.DELIVERED).toBe('delivered');
      expect(ORDER_STATUS.CANCELLED).toBe('cancelled');
      expect(ORDER_STATUS.REFUNDED).toBe('refunded');
    });
  });

  describe('PAYMENT_STATUS', () => {
    it('should have all required payment statuses', () => {
      expect(PAYMENT_STATUS.PENDING).toBe('pending');
      expect(PAYMENT_STATUS.COMPLETED).toBe('completed');
      expect(PAYMENT_STATUS.FAILED).toBe('failed');
      expect(PAYMENT_STATUS.REFUNDED).toBe('refunded');
      expect(PAYMENT_STATUS.CANCELLED).toBe('cancelled');
    });
  });

  describe('PAYMENT_METHODS', () => {
    it('should have all required payment methods', () => {
      expect(PAYMENT_METHODS.CHAPA).toBe('chapa');
      expect(PAYMENT_METHODS.CASH_ON_DELIVERY).toBe('cash_on_delivery');
      expect(PAYMENT_METHODS.BANK_TRANSFER).toBe('bank_transfer');
    });
  });

  describe('CATEGORY_STATUS', () => {
    it('should have all required category statuses', () => {
      expect(CATEGORY_STATUS.ACTIVE).toBe('active');
      expect(CATEGORY_STATUS.INACTIVE).toBe('inactive');
    });
  });

  describe('BANNER_POSITIONS', () => {
    it('should have all required banner positions', () => {
      expect(BANNER_POSITIONS.HOME_MAIN).toBe('home_main');
      expect(BANNER_POSITIONS.HOME_SECONDARY).toBe('home_secondary');
      expect(BANNER_POSITIONS.CATEGORY_TOP).toBe('category_top');
      expect(BANNER_POSITIONS.PRODUCT_SIDEBAR).toBe('product_sidebar');
    });
  });

  describe('BANNER_LINK_TYPES', () => {
    it('should have all required banner link types', () => {
      expect(BANNER_LINK_TYPES.PRODUCT).toBe('product');
      expect(BANNER_LINK_TYPES.CATEGORY).toBe('category');
      expect(BANNER_LINK_TYPES.URL).toBe('url');
      expect(BANNER_LINK_TYPES.NONE).toBe('none');
    });
  });

  describe('PAGINATION', () => {
    it('should have correct pagination defaults', () => {
      expect(PAGINATION.DEFAULT_PAGE).toBe(1);
      expect(PAGINATION.DEFAULT_LIMIT).toBe(10);
      expect(PAGINATION.LIMIT_OPTIONS).toEqual([10, 25, 50, 100]);
    });
  });

  describe('API_TIMEOUTS', () => {
    it('should have correct timeout values', () => {
      expect(API_TIMEOUTS.DEFAULT).toBe(30000);
      expect(API_TIMEOUTS.UPLOAD).toBe(60000);
      expect(API_TIMEOUTS.EXPORT).toBe(120000);
    });
  });

  describe('UPLOAD_LIMITS', () => {
    it('should have correct upload limits', () => {
      expect(UPLOAD_LIMITS.MAX_FILE_SIZE).toBe(5 * 1024 * 1024);
      expect(UPLOAD_LIMITS.MAX_IMAGE_SIZE).toBe(2 * 1024 * 1024);
      expect(UPLOAD_LIMITS.ALLOWED_IMAGE_TYPES).toContain('image/jpeg');
      expect(UPLOAD_LIMITS.ALLOWED_DOCUMENT_TYPES).toContain('application/pdf');
    });
  });

  describe('SESSION', () => {
    it('should have correct session settings', () => {
      expect(SESSION.INACTIVITY_TIMEOUT).toBe(30 * 60 * 1000);
      expect(SESSION.TOKEN_REFRESH_INTERVAL).toBe(15 * 60 * 1000);
    });
  });

  describe('STORAGE_KEYS', () => {
    it('should have all required storage keys', () => {
      expect(STORAGE_KEYS.AUTH_TOKEN).toBe('adminToken');
      expect(STORAGE_KEYS.REFRESH_TOKEN).toBe('adminRefreshToken');
      expect(STORAGE_KEYS.USER_DATA).toBe('adminUserData');
      expect(STORAGE_KEYS.REMEMBER_ME).toBe('adminRememberMe');
      expect(STORAGE_KEYS.DARK_MODE).toBe('adminDarkMode');
      expect(STORAGE_KEYS.SIDEBAR_STATE).toBe('adminSidebarState');
    });
  });

  describe('STATUS_COLORS', () => {
    it('should map statuses to correct colors', () => {
      expect(STATUS_COLORS.pending).toBe('warning');
      expect(STATUS_COLORS.approved).toBe('success');
      expect(STATUS_COLORS.rejected).toBe('error');
      expect(STATUS_COLORS.active).toBe('success');
      expect(STATUS_COLORS.inactive).toBe('default');
    });
  });

  describe('BREAKPOINTS', () => {
    it('should have correct responsive breakpoints', () => {
      expect(BREAKPOINTS.XS).toBe(0);
      expect(BREAKPOINTS.SM).toBe(600);
      expect(BREAKPOINTS.MD).toBe(900);
      expect(BREAKPOINTS.LG).toBe(1200);
      expect(BREAKPOINTS.XL).toBe(1536);
    });
  });

  describe('SIDEBAR', () => {
    it('should have correct sidebar dimensions', () => {
      expect(SIDEBAR.WIDTH).toBe(280);
      expect(SIDEBAR.COLLAPSED_WIDTH).toBe(64);
    });
  });

  describe('DEBOUNCE_DELAYS', () => {
    it('should have correct debounce delays', () => {
      expect(DEBOUNCE_DELAYS.SEARCH).toBe(500);
      expect(DEBOUNCE_DELAYS.INPUT).toBe(300);
      expect(DEBOUNCE_DELAYS.RESIZE).toBe(200);
    });
  });

  describe('CURRENCY', () => {
    it('should have correct currency settings', () => {
      expect(CURRENCY.CODE).toBe('ETB');
      expect(CURRENCY.SYMBOL).toBe('Br');
      expect(CURRENCY.LOCALE).toBe('en-ET');
    });
  });

  describe('TIMEZONE', () => {
    it('should be set to Africa/Addis_Ababa', () => {
      expect(TIMEZONE).toBe('Africa/Addis_Ababa');
    });
  });

  describe('LANGUAGES', () => {
    it('should have English and Amharic', () => {
      expect(LANGUAGES).toHaveLength(2);
      expect(LANGUAGES[0]).toEqual({ code: 'en', name: 'English' });
      expect(LANGUAGES[1]).toEqual({ code: 'am', name: 'Amharic' });
    });
  });

  describe('ORDER_STATUS_TRANSITIONS', () => {
    it('should define valid status transitions', () => {
      expect(ORDER_STATUS_TRANSITIONS[ORDER_STATUS.PENDING]).toContain(ORDER_STATUS.CONFIRMED);
      expect(ORDER_STATUS_TRANSITIONS[ORDER_STATUS.CONFIRMED]).toContain(ORDER_STATUS.PROCESSING);
      expect(ORDER_STATUS_TRANSITIONS[ORDER_STATUS.PROCESSING]).toContain(ORDER_STATUS.SHIPPED);
      expect(ORDER_STATUS_TRANSITIONS[ORDER_STATUS.SHIPPED]).toContain(ORDER_STATUS.DELIVERED);
    });

    it('should not allow transitions from terminal states', () => {
      expect(ORDER_STATUS_TRANSITIONS[ORDER_STATUS.CANCELLED]).toEqual([]);
      expect(ORDER_STATUS_TRANSITIONS[ORDER_STATUS.REFUNDED]).toEqual([]);
    });
  });

  describe('VALIDATION_RULES', () => {
    it('should have correct validation rules', () => {
      expect(VALIDATION_RULES.MIN_PASSWORD_LENGTH).toBe(6);
      expect(VALIDATION_RULES.MAX_PASSWORD_LENGTH).toBe(128);
      expect(VALIDATION_RULES.MIN_USERNAME_LENGTH).toBe(3);
      expect(VALIDATION_RULES.MAX_USERNAME_LENGTH).toBe(50);
    });
  });

  describe('ERROR_MESSAGES', () => {
    it('should have all required error messages', () => {
      expect(ERROR_MESSAGES.NETWORK_ERROR).toBeDefined();
      expect(ERROR_MESSAGES.UNAUTHORIZED).toBeDefined();
      expect(ERROR_MESSAGES.SESSION_EXPIRED).toBeDefined();
      expect(ERROR_MESSAGES.SERVER_ERROR).toBeDefined();
    });
  });

  describe('SUCCESS_MESSAGES', () => {
    it('should have all required success messages', () => {
      expect(SUCCESS_MESSAGES.LOGIN_SUCCESS).toBeDefined();
      expect(SUCCESS_MESSAGES.LOGOUT_SUCCESS).toBeDefined();
      expect(SUCCESS_MESSAGES.SAVE_SUCCESS).toBeDefined();
      expect(SUCCESS_MESSAGES.DELETE_SUCCESS).toBeDefined();
    });
  });

  describe('EXPORT_FORMATS', () => {
    it('should have all export formats', () => {
      expect(EXPORT_FORMATS.EXCEL).toBe('excel');
      expect(EXPORT_FORMATS.PDF).toBe('pdf');
      expect(EXPORT_FORMATS.CSV).toBe('csv');
    });
  });

  describe('CHART_PERIODS', () => {
    it('should have all chart periods', () => {
      expect(CHART_PERIODS.DAILY).toBe('daily');
      expect(CHART_PERIODS.WEEKLY).toBe('weekly');
      expect(CHART_PERIODS.MONTHLY).toBe('monthly');
      expect(CHART_PERIODS.YEARLY).toBe('yearly');
    });
  });

  describe('LOADING_STATES', () => {
    it('should have all loading states', () => {
      expect(LOADING_STATES.IDLE).toBe('idle');
      expect(LOADING_STATES.LOADING).toBe('loading');
      expect(LOADING_STATES.SUCCESS).toBe('success');
      expect(LOADING_STATES.ERROR).toBe('error');
    });
  });

  describe('VIEW_MODES', () => {
    it('should have grid and list view modes', () => {
      expect(VIEW_MODES.GRID).toBe('grid');
      expect(VIEW_MODES.LIST).toBe('list');
    });
  });
});
