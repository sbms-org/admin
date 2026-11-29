import toast from 'react-hot-toast';

/**
 * Toast notification utilities
 * Provides consistent toast notifications throughout the application
 */

/**
 * Show success toast
 * @param {string} message - Success message to display
 * @param {object} options - Additional toast options
 */
export const showSuccess = (message, options = {}) => {
  return toast.success(message, {
    duration: 3000,
    ...options
  });
};

/**
 * Show error toast
 * @param {string} message - Error message to display
 * @param {object} options - Additional toast options
 */
export const showError = (message, options = {}) => {
  return toast.error(message, {
    duration: 4000,
    ...options
  });
};

/**
 * Show info toast
 * @param {string} message - Info message to display
 * @param {object} options - Additional toast options
 */
export const showInfo = (message, options = {}) => {
  return toast(message, {
    icon: 'ℹ️',
    duration: 3000,
    ...options
  });
};

/**
 * Show warning toast
 * @param {string} message - Warning message to display
 * @param {object} options - Additional toast options
 */
export const showWarning = (message, options = {}) => {
  return toast(message, {
    icon: '⚠️',
    duration: 3500,
    style: {
      background: '#F59E0B',
      color: '#fff',
    },
    ...options
  });
};

/**
 * Show loading toast
 * @param {string} message - Loading message to display
 * @param {object} options - Additional toast options
 * @returns {string} Toast ID for dismissal
 */
export const showLoading = (message, options = {}) => {
  return toast.loading(message, options);
};

/**
 * Dismiss a specific toast
 * @param {string} toastId - ID of the toast to dismiss
 */
export const dismissToast = (toastId) => {
  toast.dismiss(toastId);
};

/**
 * Dismiss all toasts
 */
export const dismissAllToasts = () => {
  toast.dismiss();
};

/**
 * Show promise toast - automatically handles loading, success, and error states
 * @param {Promise} promise - Promise to track
 * @param {object} messages - Messages for different states
 * @param {string} messages.loading - Loading message
 * @param {string} messages.success - Success message
 * @param {string} messages.error - Error message
 * @param {object} options - Additional toast options
 */
export const showPromise = (promise, messages, options = {}) => {
  return toast.promise(
    promise,
    {
      loading: messages.loading || 'Loading...',
      success: messages.success || 'Success!',
      error: messages.error || 'Something went wrong'
    },
    options
  );
};

/**
 * Show custom toast with custom JSX content
 * @param {React.ReactNode} content - Custom JSX content
 * @param {object} options - Additional toast options
 */
export const showCustom = (content, options = {}) => {
  return toast.custom(content, options);
};

// Export showToast object for backward compatibility
export const showToast = {
  success: showSuccess,
  error: showError,
  info: showInfo,
  warning: showWarning,
  loading: showLoading,
  dismiss: dismissToast,
  dismissAll: dismissAllToasts,
  promise: showPromise,
  custom: showCustom
};

// Export default toast for direct access if needed
export default toast;
