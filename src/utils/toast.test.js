import { describe, it, expect, vi, beforeEach } from 'vitest';
import toast from 'react-hot-toast';
import {
  showSuccess,
  showError,
  showInfo,
  showWarning,
  showLoading,
  dismissToast,
  dismissAllToasts,
  showPromise,
  showCustom
} from './toast';

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
    loading: vi.fn(),
    dismiss: vi.fn(),
    promise: vi.fn(),
    custom: vi.fn(),
    __esModule: true
  }
}));

describe('Toast Utilities', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('showSuccess', () => {
    it('should call toast.success with message and default duration', () => {
      const message = 'Operation successful';
      showSuccess(message);

      expect(toast.success).toHaveBeenCalledWith(message, {
        duration: 3000
      });
    });

    it('should call toast.success with custom options', () => {
      const message = 'Operation successful';
      const options = { duration: 5000, position: 'bottom-center' };
      showSuccess(message, options);

      expect(toast.success).toHaveBeenCalledWith(message, {
        duration: 5000,
        position: 'bottom-center'
      });
    });
  });

  describe('showError', () => {
    it('should call toast.error with message and default duration', () => {
      const message = 'Operation failed';
      showError(message);

      expect(toast.error).toHaveBeenCalledWith(message, {
        duration: 4000
      });
    });

    it('should call toast.error with custom options', () => {
      const message = 'Operation failed';
      const options = { duration: 6000 };
      showError(message, options);

      expect(toast.error).toHaveBeenCalledWith(message, {
        duration: 6000
      });
    });
  });

  describe('showInfo', () => {
    it('should call toast with info icon and message', () => {
      const message = 'Information message';
      showInfo(message);

      expect(toast).toHaveBeenCalledWith(message, {
        icon: 'ℹ️',
        duration: 3000
      });
    });
  });

  describe('showWarning', () => {
    it('should call toast with warning icon and custom styling', () => {
      const message = 'Warning message';
      showWarning(message);

      expect(toast).toHaveBeenCalledWith(message, {
        icon: '⚠️',
        duration: 3500,
        style: {
          background: '#F59E0B',
          color: '#fff'
        }
      });
    });
  });

  describe('showLoading', () => {
    it('should call toast.loading with message', () => {
      const message = 'Loading...';
      const toastId = 'loading-123';
      toast.loading.mockReturnValue(toastId);

      const result = showLoading(message);

      expect(toast.loading).toHaveBeenCalledWith(message, {});
      expect(result).toBe(toastId);
    });

    it('should call toast.loading with custom options', () => {
      const message = 'Loading...';
      const options = { position: 'top-center' };
      showLoading(message, options);

      expect(toast.loading).toHaveBeenCalledWith(message, options);
    });
  });

  describe('dismissToast', () => {
    it('should call toast.dismiss with toast ID', () => {
      const toastId = 'toast-123';
      dismissToast(toastId);

      expect(toast.dismiss).toHaveBeenCalledWith(toastId);
    });
  });

  describe('dismissAllToasts', () => {
    it('should call toast.dismiss without arguments', () => {
      dismissAllToasts();

      expect(toast.dismiss).toHaveBeenCalledWith();
    });
  });

  describe('showPromise', () => {
    it('should call toast.promise with promise and messages', () => {
      const promise = Promise.resolve('success');
      const messages = {
        loading: 'Loading...',
        success: 'Success!',
        error: 'Error!'
      };

      showPromise(promise, messages);

      expect(toast.promise).toHaveBeenCalledWith(
        promise,
        messages,
        {}
      );
    });

    it('should use default messages when not provided', () => {
      const promise = Promise.resolve('success');
      const messages = {};

      showPromise(promise, messages);

      expect(toast.promise).toHaveBeenCalledWith(
        promise,
        {
          loading: 'Loading...',
          success: 'Success!',
          error: 'Something went wrong'
        },
        {}
      );
    });

    it('should call toast.promise with custom options', () => {
      const promise = Promise.resolve('success');
      const messages = {
        loading: 'Saving...',
        success: 'Saved!',
        error: 'Failed to save'
      };
      const options = { position: 'bottom-right' };

      showPromise(promise, messages, options);

      expect(toast.promise).toHaveBeenCalledWith(
        promise,
        messages,
        options
      );
    });
  });

  describe('showCustom', () => {
    it('should call toast.custom with content', () => {
      const content = '<div>Custom content</div>';
      showCustom(content);

      expect(toast.custom).toHaveBeenCalledWith(content, {});
    });

    it('should call toast.custom with custom options', () => {
      const content = '<div>Custom content</div>';
      const options = { duration: 5000 };
      showCustom(content, options);

      expect(toast.custom).toHaveBeenCalledWith(content, options);
    });
  });
});
