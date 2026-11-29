import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { usePagination } from './usePagination';

describe('usePagination', () => {
  describe('Initialization', () => {
    it('should initialize with default values', () => {
      const { result } = renderHook(() => usePagination());

      expect(result.current.page).toBe(1);
      expect(result.current.limit).toBe(10);
    });

    it('should initialize with custom values', () => {
      const { result } = renderHook(() => usePagination(3, 25));

      expect(result.current.page).toBe(3);
      expect(result.current.limit).toBe(25);
    });

    it('should provide all required methods', () => {
      const { result } = renderHook(() => usePagination());

      expect(result.current).toHaveProperty('page');
      expect(result.current).toHaveProperty('limit');
      expect(result.current).toHaveProperty('setPage');
      expect(result.current).toHaveProperty('setLimit');
      expect(result.current).toHaveProperty('reset');
      expect(typeof result.current.setPage).toBe('function');
      expect(typeof result.current.setLimit).toBe('function');
      expect(typeof result.current.reset).toBe('function');
    });
  });

  describe('Page Management', () => {
    it('should update page when setPage is called', () => {
      const { result } = renderHook(() => usePagination());

      act(() => {
        result.current.setPage(5);
      });

      expect(result.current.page).toBe(5);
    });

    it('should handle multiple page changes', () => {
      const { result } = renderHook(() => usePagination());

      act(() => {
        result.current.setPage(2);
      });
      expect(result.current.page).toBe(2);

      act(() => {
        result.current.setPage(7);
      });
      expect(result.current.page).toBe(7);

      act(() => {
        result.current.setPage(1);
      });
      expect(result.current.page).toBe(1);
    });

    it('should not affect limit when changing page', () => {
      const { result } = renderHook(() => usePagination(1, 20));

      act(() => {
        result.current.setPage(3);
      });

      expect(result.current.page).toBe(3);
      expect(result.current.limit).toBe(20);
    });
  });

  describe('Limit Management', () => {
    it('should update limit when setLimit is called', () => {
      const { result } = renderHook(() => usePagination());

      act(() => {
        result.current.setLimit(25);
      });

      expect(result.current.limit).toBe(25);
    });

    it('should reset page to 1 when limit changes', () => {
      const { result } = renderHook(() => usePagination());

      // First, change to a different page
      act(() => {
        result.current.setPage(5);
      });
      expect(result.current.page).toBe(5);

      // Then change the limit
      act(() => {
        result.current.setLimit(50);
      });

      expect(result.current.limit).toBe(50);
      expect(result.current.page).toBe(1); // Should reset to page 1
    });

    it('should handle multiple limit changes', () => {
      const { result } = renderHook(() => usePagination());

      act(() => {
        result.current.setLimit(20);
      });
      expect(result.current.limit).toBe(20);

      act(() => {
        result.current.setLimit(50);
      });
      expect(result.current.limit).toBe(50);

      act(() => {
        result.current.setLimit(100);
      });
      expect(result.current.limit).toBe(100);
    });
  });

  describe('Reset Functionality', () => {
    it('should reset to initial values', () => {
      const { result } = renderHook(() => usePagination(2, 15));

      // Change limit first (which resets page to 1)
      act(() => {
        result.current.setLimit(50);
      });

      // Then change page
      act(() => {
        result.current.setPage(10);
      });

      expect(result.current.page).toBe(10);
      expect(result.current.limit).toBe(50);

      // Reset
      act(() => {
        result.current.reset();
      });

      expect(result.current.page).toBe(2);
      expect(result.current.limit).toBe(15);
    });

    it('should reset to default values when no initial values provided', () => {
      const { result } = renderHook(() => usePagination());

      // Change both page and limit
      act(() => {
        result.current.setPage(8);
        result.current.setLimit(100);
      });

      // Reset
      act(() => {
        result.current.reset();
      });

      expect(result.current.page).toBe(1);
      expect(result.current.limit).toBe(10);
    });

    it('should allow changes after reset', () => {
      const { result } = renderHook(() => usePagination());

      // Change, reset, then change again
      act(() => {
        result.current.setPage(5);
      });

      act(() => {
        result.current.reset();
      });

      act(() => {
        result.current.setPage(3);
      });

      expect(result.current.page).toBe(3);
    });
  });

  describe('Edge Cases', () => {
    it('should handle page 0', () => {
      const { result } = renderHook(() => usePagination());

      act(() => {
        result.current.setPage(0);
      });

      expect(result.current.page).toBe(0);
    });

    it('should handle negative page numbers', () => {
      const { result } = renderHook(() => usePagination());

      act(() => {
        result.current.setPage(-1);
      });

      expect(result.current.page).toBe(-1);
    });

    it('should handle very large page numbers', () => {
      const { result } = renderHook(() => usePagination());

      act(() => {
        result.current.setPage(999999);
      });

      expect(result.current.page).toBe(999999);
    });

    it('should handle limit of 0', () => {
      const { result } = renderHook(() => usePagination());

      act(() => {
        result.current.setLimit(0);
      });

      expect(result.current.limit).toBe(0);
    });

    it('should handle very large limit values', () => {
      const { result } = renderHook(() => usePagination());

      act(() => {
        result.current.setLimit(10000);
      });

      expect(result.current.limit).toBe(10000);
    });
  });

  describe('Integration Scenarios', () => {
    it('should handle typical pagination workflow', () => {
      const { result } = renderHook(() => usePagination());

      // User navigates to page 3
      act(() => {
        result.current.setPage(3);
      });
      expect(result.current.page).toBe(3);

      // User changes items per page to 25
      act(() => {
        result.current.setLimit(25);
      });
      expect(result.current.page).toBe(1); // Should reset
      expect(result.current.limit).toBe(25);

      // User navigates to page 2 with new limit
      act(() => {
        result.current.setPage(2);
      });
      expect(result.current.page).toBe(2);
      expect(result.current.limit).toBe(25);
    });

    it('should maintain state independence between multiple instances', () => {
      const { result: result1 } = renderHook(() => usePagination());
      const { result: result2 } = renderHook(() => usePagination());

      act(() => {
        result1.current.setPage(5);
        result2.current.setPage(10);
      });

      expect(result1.current.page).toBe(5);
      expect(result2.current.page).toBe(10);
    });
  });
});
