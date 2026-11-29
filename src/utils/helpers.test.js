import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  generateSlug,
  calculatePercentageChange,
  getTrend,
  isOrderStatusTransitionAllowed,
  getAllowedOrderStatusTransitions,
  getDateRange,
  deepClone,
  isEmpty,
  debounce,
  throttle,
  getInitials,
  generateColor,
  formatFileSize,
  isValidFileType,
  isValidFileSize,
  fileToBase64,
  copyToClipboard,
  parseQueryString,
  buildQueryString,
  getNestedProperty,
  setNestedProperty,
  groupBy,
  sortBy,
  removeDuplicates,
  chunk,
  flatten,
  average,
  sum,
  randomItem,
  shuffle,
  sleep,
  isValidEmail,
  isValidUrl,
  sanitizeHtml,
  escapeRegex,
  capitalize,
  toTitleCase,
  getStorageItem,
  setStorageItem,
  removeStorageItem,
  clearStorage
} from './helpers';
import { ORDER_STATUS, DATE_RANGES } from './constants';

describe('helpers', () => {
  describe('generateSlug', () => {
    it('should convert text to slug', () => {
      expect(generateSlug('Hello World')).toBe('hello-world');
      expect(generateSlug('Product Name 123')).toBe('product-name-123');
    });

    it('should remove special characters', () => {
      expect(generateSlug('Hello@World!')).toBe('helloworld');
      expect(generateSlug('Test & Product')).toBe('test-product');
    });

    it('should handle empty string', () => {
      expect(generateSlug('')).toBe('');
      expect(generateSlug(null)).toBe('');
    });

    it('should remove multiple hyphens', () => {
      expect(generateSlug('Hello   World')).toBe('hello-world');
    });
  });

  describe('calculatePercentageChange', () => {
    it('should calculate positive percentage change', () => {
      expect(calculatePercentageChange(150, 100)).toBe(50);
    });

    it('should calculate negative percentage change', () => {
      expect(calculatePercentageChange(75, 100)).toBe(-25);
    });

    it('should return 0 when previous is 0', () => {
      expect(calculatePercentageChange(100, 0)).toBe(0);
    });

    it('should return 0 when previous is null', () => {
      expect(calculatePercentageChange(100, null)).toBe(0);
    });
  });

  describe('getTrend', () => {
    it('should return up trend for positive change', () => {
      const trend = getTrend(150, 100);
      expect(trend.direction).toBe('up');
      expect(trend.percentage).toBe('50.0');
    });

    it('should return down trend for negative change', () => {
      const trend = getTrend(75, 100);
      expect(trend.direction).toBe('down');
      expect(trend.percentage).toBe('25.0');
    });

    it('should return neutral trend for no change', () => {
      const trend = getTrend(100, 100);
      expect(trend.direction).toBe('neutral');
      expect(trend.percentage).toBe('0.0');
    });
  });

  describe('isOrderStatusTransitionAllowed', () => {
    it('should allow valid transitions', () => {
      expect(isOrderStatusTransitionAllowed(ORDER_STATUS.PENDING, ORDER_STATUS.CONFIRMED)).toBe(true);
      expect(isOrderStatusTransitionAllowed(ORDER_STATUS.CONFIRMED, ORDER_STATUS.PROCESSING)).toBe(true);
    });

    it('should not allow invalid transitions', () => {
      expect(isOrderStatusTransitionAllowed(ORDER_STATUS.DELIVERED, ORDER_STATUS.PENDING)).toBe(false);
      expect(isOrderStatusTransitionAllowed(ORDER_STATUS.CANCELLED, ORDER_STATUS.CONFIRMED)).toBe(false);
    });
  });

  describe('getAllowedOrderStatusTransitions', () => {
    it('should return allowed transitions', () => {
      const transitions = getAllowedOrderStatusTransitions(ORDER_STATUS.PENDING);
      expect(transitions).toContain(ORDER_STATUS.CONFIRMED);
      expect(transitions).toContain(ORDER_STATUS.CANCELLED);
    });

    it('should return empty array for terminal status', () => {
      const transitions = getAllowedOrderStatusTransitions(ORDER_STATUS.CANCELLED);
      expect(transitions).toEqual([]);
    });
  });

  describe('getDateRange', () => {
    it('should return today date range', () => {
      const range = getDateRange(DATE_RANGES.TODAY);
      expect(range.start).toBeDefined();
      expect(range.end).toBeDefined();
    });

    it('should return last 7 days range', () => {
      const range = getDateRange(DATE_RANGES.LAST_7_DAYS);
      expect(range.start).toBeDefined();
      expect(range.end).toBeDefined();
    });
  });

  describe('deepClone', () => {
    it('should clone object', () => {
      const obj = { a: 1, b: { c: 2 } };
      const cloned = deepClone(obj);
      expect(cloned).toEqual(obj);
      expect(cloned).not.toBe(obj);
    });

    it('should handle null', () => {
      expect(deepClone(null)).toBe(null);
    });

    it('should handle primitives', () => {
      expect(deepClone(5)).toBe(5);
      expect(deepClone('test')).toBe('test');
    });
  });

  describe('isEmpty', () => {
    it('should return true for empty values', () => {
      expect(isEmpty(null)).toBe(true);
      expect(isEmpty(undefined)).toBe(true);
      expect(isEmpty([])).toBe(true);
      expect(isEmpty({})).toBe(true);
    });

    it('should return false for non-empty values', () => {
      expect(isEmpty([1])).toBe(false);
      expect(isEmpty({ a: 1 })).toBe(false);
    });
  });

  describe('debounce', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should debounce function calls', () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 100);

      debounced();
      debounced();
      debounced();

      expect(fn).not.toHaveBeenCalled();

      vi.advanceTimersByTime(100);
      expect(fn).toHaveBeenCalledTimes(1);
    });
  });

  describe('throttle', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should throttle function calls', () => {
      const fn = vi.fn();
      const throttled = throttle(fn, 100);

      throttled();
      throttled();
      throttled();

      expect(fn).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(100);
      throttled();
      expect(fn).toHaveBeenCalledTimes(2);
    });
  });

  describe('getInitials', () => {
    it('should get initials from full name', () => {
      expect(getInitials('John Doe')).toBe('JD');
      expect(getInitials('Jane Smith')).toBe('JS');
    });

    it('should handle single name', () => {
      expect(getInitials('John')).toBe('J');
    });

    it('should handle empty string', () => {
      expect(getInitials('')).toBe('');
    });

    it('should handle multiple names', () => {
      expect(getInitials('John Michael Doe')).toBe('JD');
    });
  });

  describe('generateColor', () => {
    it('should generate consistent color for same seed', () => {
      const color1 = generateColor('test');
      const color2 = generateColor('test');
      expect(color1).toBe(color2);
    });

    it('should generate different colors for different seeds', () => {
      const color1 = generateColor('test1');
      const color2 = generateColor('test2');
      expect(color1).not.toBe(color2);
    });

    it('should return hex color', () => {
      const color = generateColor('test');
      expect(color).toMatch(/^#[0-9a-f]{6}$/);
    });
  });

  describe('formatFileSize', () => {
    it('should format bytes', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(500)).toBe('500 Bytes');
    });

    it('should format kilobytes', () => {
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(2048)).toBe('2 KB');
    });

    it('should format megabytes', () => {
      expect(formatFileSize(1048576)).toBe('1 MB');
      expect(formatFileSize(5242880)).toBe('5 MB');
    });
  });

  describe('isValidFileType', () => {
    it('should validate file type', () => {
      const file = { type: 'image/jpeg' };
      expect(isValidFileType(file, ['image/jpeg', 'image/png'])).toBe(true);
      expect(isValidFileType(file, ['image/png'])).toBe(false);
    });

    it('should handle null values', () => {
      expect(isValidFileType(null, ['image/jpeg'])).toBe(false);
      expect(isValidFileType({ type: 'image/jpeg' }, null)).toBe(false);
    });
  });

  describe('isValidFileSize', () => {
    it('should validate file size', () => {
      const file = { size: 1000 };
      expect(isValidFileSize(file, 2000)).toBe(true);
      expect(isValidFileSize(file, 500)).toBe(false);
    });

    it('should handle null values', () => {
      expect(isValidFileSize(null, 1000)).toBe(false);
      expect(isValidFileSize({ size: 1000 }, null)).toBe(false);
    });
  });

  describe('parseQueryString', () => {
    it('should parse query string', () => {
      const result = parseQueryString('?page=1&limit=10');
      expect(result).toEqual({ page: '1', limit: '10' });
    });

    it('should handle empty query string', () => {
      const result = parseQueryString('');
      expect(result).toEqual({});
    });
  });

  describe('buildQueryString', () => {
    it('should build query string', () => {
      const result = buildQueryString({ page: 1, limit: 10 });
      expect(result).toBe('page=1&limit=10');
    });

    it('should skip null and undefined values', () => {
      const result = buildQueryString({ page: 1, limit: null, search: undefined });
      expect(result).toBe('page=1');
    });

    it('should skip empty strings', () => {
      const result = buildQueryString({ page: 1, search: '' });
      expect(result).toBe('page=1');
    });
  });

  describe('getNestedProperty', () => {
    it('should get nested property', () => {
      const obj = { user: { profile: { name: 'John' } } };
      expect(getNestedProperty(obj, 'user.profile.name')).toBe('John');
    });

    it('should return default value for missing property', () => {
      const obj = { user: {} };
      expect(getNestedProperty(obj, 'user.profile.name', 'Default')).toBe('Default');
    });

    it('should handle null object', () => {
      expect(getNestedProperty(null, 'user.name', 'Default')).toBe('Default');
    });
  });

  describe('setNestedProperty', () => {
    it('should set nested property', () => {
      const obj = {};
      setNestedProperty(obj, 'user.profile.name', 'John');
      expect(obj.user.profile.name).toBe('John');
    });

    it('should overwrite existing property', () => {
      const obj = { user: { profile: { name: 'Jane' } } };
      setNestedProperty(obj, 'user.profile.name', 'John');
      expect(obj.user.profile.name).toBe('John');
    });
  });

  describe('groupBy', () => {
    it('should group array by key', () => {
      const array = [
        { category: 'A', value: 1 },
        { category: 'B', value: 2 },
        { category: 'A', value: 3 }
      ];
      const result = groupBy(array, 'category');
      expect(result.A).toHaveLength(2);
      expect(result.B).toHaveLength(1);
    });
  });

  describe('sortBy', () => {
    it('should sort array ascending', () => {
      const array = [{ value: 3 }, { value: 1 }, { value: 2 }];
      const result = sortBy(array, 'value', 'asc');
      expect(result[0].value).toBe(1);
      expect(result[2].value).toBe(3);
    });

    it('should sort array descending', () => {
      const array = [{ value: 1 }, { value: 3 }, { value: 2 }];
      const result = sortBy(array, 'value', 'desc');
      expect(result[0].value).toBe(3);
      expect(result[2].value).toBe(1);
    });
  });

  describe('removeDuplicates', () => {
    it('should remove duplicates from primitive array', () => {
      const array = [1, 2, 2, 3, 3, 3];
      const result = removeDuplicates(array);
      expect(result).toEqual([1, 2, 3]);
    });

    it('should remove duplicates from object array by key', () => {
      const array = [
        { id: 1, name: 'A' },
        { id: 2, name: 'B' },
        { id: 1, name: 'C' }
      ];
      const result = removeDuplicates(array, 'id');
      expect(result).toHaveLength(2);
    });
  });

  describe('chunk', () => {
    it('should chunk array', () => {
      const array = [1, 2, 3, 4, 5];
      const result = chunk(array, 2);
      expect(result).toEqual([[1, 2], [3, 4], [5]]);
    });
  });

  describe('flatten', () => {
    it('should flatten nested array', () => {
      const array = [1, [2, [3, [4]]]];
      const result = flatten(array);
      expect(result).toEqual([1, 2, 3, 4]);
    });

    it('should flatten to specific depth', () => {
      const array = [1, [2, [3, [4]]]];
      const result = flatten(array, 1);
      expect(result).toEqual([1, 2, [3, [4]]]);
    });
  });

  describe('average', () => {
    it('should calculate average', () => {
      expect(average([1, 2, 3, 4, 5])).toBe(3);
    });

    it('should return 0 for empty array', () => {
      expect(average([])).toBe(0);
    });
  });

  describe('sum', () => {
    it('should calculate sum', () => {
      expect(sum([1, 2, 3, 4, 5])).toBe(15);
    });

    it('should return 0 for empty array', () => {
      expect(sum([])).toBe(0);
    });
  });

  describe('randomItem', () => {
    it('should return random item', () => {
      const array = [1, 2, 3, 4, 5];
      const item = randomItem(array);
      expect(array).toContain(item);
    });

    it('should return null for empty array', () => {
      expect(randomItem([])).toBe(null);
    });
  });

  describe('shuffle', () => {
    it('should shuffle array', () => {
      const array = [1, 2, 3, 4, 5];
      const shuffled = shuffle(array);
      expect(shuffled).toHaveLength(array.length);
      expect(shuffled).not.toBe(array);
    });
  });

  describe('sleep', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should delay execution', async () => {
      const promise = sleep(1000);
      vi.advanceTimersByTime(1000);
      await promise;
      expect(true).toBe(true);
    });
  });

  describe('isValidEmail', () => {
    it('should validate email', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
    });
  });

  describe('isValidUrl', () => {
    it('should validate URL', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('http://example.com')).toBe(true);
      expect(isValidUrl('invalid')).toBe(false);
    });
  });

  describe('sanitizeHtml', () => {
    it('should sanitize HTML', () => {
      const result = sanitizeHtml('<script>alert("xss")</script>');
      expect(result).not.toContain('<script>');
    });
  });

  describe('escapeRegex', () => {
    it('should escape regex special characters', () => {
      expect(escapeRegex('test.com')).toBe('test\\.com');
      expect(escapeRegex('test*')).toBe('test\\*');
    });
  });

  describe('capitalize', () => {
    it('should capitalize first letter', () => {
      expect(capitalize('hello')).toBe('Hello');
      expect(capitalize('HELLO')).toBe('Hello');
    });

    it('should handle empty string', () => {
      expect(capitalize('')).toBe('');
    });
  });

  describe('toTitleCase', () => {
    it('should convert to title case', () => {
      expect(toTitleCase('hello world')).toBe('Hello World');
      expect(toTitleCase('HELLO WORLD')).toBe('Hello World');
    });

    it('should handle empty string', () => {
      expect(toTitleCase('')).toBe('');
    });
  });

  describe('localStorage helpers', () => {
    beforeEach(() => {
      localStorage.clear();
    });

    describe('getStorageItem', () => {
      it('should get item from storage', () => {
        localStorage.setItem('test', JSON.stringify({ value: 'test' }));
        expect(getStorageItem('test')).toEqual({ value: 'test' });
      });

      it('should return default value for missing item', () => {
        expect(getStorageItem('missing', 'default')).toBe('default');
      });
    });

    describe('setStorageItem', () => {
      it('should set item in storage', () => {
        setStorageItem('test', { value: 'test' });
        expect(localStorage.getItem('test')).toBe(JSON.stringify({ value: 'test' }));
      });
    });

    describe('removeStorageItem', () => {
      it('should remove item from storage', () => {
        localStorage.setItem('test', 'value');
        removeStorageItem('test');
        expect(localStorage.getItem('test')).toBe(null);
      });
    });

    describe('clearStorage', () => {
      it('should clear all storage', () => {
        localStorage.setItem('test1', 'value1');
        localStorage.setItem('test2', 'value2');
        clearStorage();
        expect(localStorage.length).toBe(0);
      });
    });
  });
});
