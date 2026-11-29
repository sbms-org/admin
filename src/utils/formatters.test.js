import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate, formatDateTime, formatNumber, truncateText } from './formatters';

describe('formatters', () => {
  describe('formatCurrency', () => {
    it('formats currency with default ETB', () => {
      const result = formatCurrency(1234.56);
      expect(result).toContain('1,234.56');
    });

    it('formats currency with compact notation for thousands', () => {
      const result = formatCurrency(1500, 'ETB', true);
      expect(result).toBe('ETB 1.5K');
    });

    it('formats currency with compact notation for millions', () => {
      const result = formatCurrency(2500000, 'ETB', true);
      expect(result).toBe('ETB 2.5M');
    });

    it('handles zero value', () => {
      const result = formatCurrency(0);
      expect(result).toContain('0.00');
    });

    it('handles null value', () => {
      const result = formatCurrency(null);
      expect(result).toBe('ETB 0.00');
    });

    it('handles undefined value', () => {
      const result = formatCurrency(undefined);
      expect(result).toBe('ETB 0.00');
    });

    it('handles NaN value', () => {
      const result = formatCurrency(NaN);
      expect(result).toBe('ETB 0.00');
    });
  });

  describe('formatDate', () => {
    it('formats date with default format', () => {
      const result = formatDate('2024-01-15');
      expect(result).toBe('Jan 15, 2024');
    });

    it('formats date with custom format', () => {
      const result = formatDate('2024-01-15', 'yyyy-MM-dd');
      expect(result).toBe('2024-01-15');
    });

    it('handles empty date', () => {
      const result = formatDate('');
      expect(result).toBe('');
    });

    it('handles null date', () => {
      const result = formatDate(null);
      expect(result).toBe('');
    });

    it('handles invalid date', () => {
      const result = formatDate('invalid-date');
      expect(result).toBe('');
    });
  });

  describe('formatDateTime', () => {
    it('formats date and time', () => {
      const result = formatDateTime('2024-01-15T14:30:00');
      expect(result).toContain('Jan 15, 2024');
      expect(result).toContain('14:30');
    });

    it('handles empty date', () => {
      const result = formatDateTime('');
      expect(result).toBe('');
    });

    it('handles null date', () => {
      const result = formatDateTime(null);
      expect(result).toBe('');
    });
  });

  describe('formatNumber', () => {
    it('formats number with thousand separators', () => {
      const result = formatNumber(1234567);
      expect(result).toBe('1,234,567');
    });

    it('handles zero', () => {
      const result = formatNumber(0);
      expect(result).toBe('0');
    });

    it('handles null', () => {
      const result = formatNumber(null);
      expect(result).toBe('0');
    });

    it('handles undefined', () => {
      const result = formatNumber(undefined);
      expect(result).toBe('0');
    });

    it('handles NaN', () => {
      const result = formatNumber(NaN);
      expect(result).toBe('0');
    });
  });

  describe('truncateText', () => {
    it('truncates text longer than max length', () => {
      const result = truncateText('This is a very long text that should be truncated', 20);
      expect(result).toBe('This is a very long ...');
    });

    it('does not truncate text shorter than max length', () => {
      const result = truncateText('Short text', 20);
      expect(result).toBe('Short text');
    });

    it('uses default max length of 50', () => {
      const longText = 'a'.repeat(60);
      const result = truncateText(longText);
      expect(result).toHaveLength(53); // 50 + '...'
    });

    it('handles empty string', () => {
      const result = truncateText('');
      expect(result).toBe('');
    });

    it('handles null', () => {
      const result = truncateText(null);
      expect(result).toBe('');
    });
  });
});
