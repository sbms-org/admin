import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter, MemoryRouter, Route, Routes } from 'react-router-dom';
import ResetPassword from './ResetPassword';
import * as authService from '../../services/auth';

// Mock the auth service
vi.mock('../../services/auth', () => ({
  authService: {
    resetPassword: vi.fn()
  }
}));

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

const renderComponent = (token = 'valid-token') => {
  return render(
    <MemoryRouter initialEntries={[`/auth/reset-password?token=${token}`]}>
      <Routes>
        <Route path="/auth/reset-password" element={<ResetPassword />} />
      </Routes>
    </MemoryRouter>
  );
};

describe('ResetPassword Form Validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Token Validation', () => {
    it('should show error when token is missing', () => {
      render(
        <MemoryRouter initialEntries={['/auth/reset-password']}>
          <Routes>
            <Route path="/auth/reset-password" element={<ResetPassword />} />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByText(/invalid or missing reset token/i)).toBeInTheDocument();
    });

    it('should show form when valid token is present', () => {
      renderComponent('valid-token');

      expect(screen.getByLabelText(/new password/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    });

    it('should show request new link button when token is missing', () => {
      render(
        <MemoryRouter initialEntries={['/auth/reset-password']}>
          <Routes>
            <Route path="/auth/reset-password" element={<ResetPassword />} />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByRole('button', { name: /request new reset link/i })).toBeInTheDocument();
    });
  });

  describe('Password Field Validation', () => {
    it('should show error when password is empty', async () => {
      const user = userEvent.setup();
      renderComponent();

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/password is required/i)).toBeInTheDocument();
      });
    });

    it('should show error when password is too short', async () => {
      const user = userEvent.setup();
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      await user.type(passwordInput, '12345');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 6 characters/i)).toBeInTheDocument();
      });
    });

    it('should accept valid password length', async () => {
      const user = userEvent.setup();
      authService.authService.resetPassword.mockResolvedValue({ success: true });
      
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      
      await user.type(passwordInput, 'password123');
      await user.type(confirmInput, 'password123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(authService.authService.resetPassword).toHaveBeenCalledWith('valid-token', 'password123');
      });
    });
  });

  describe('Confirm Password Validation', () => {
    it('should show error when confirm password is empty', async () => {
      const user = userEvent.setup();
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      await user.type(passwordInput, 'password123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/please confirm your password/i)).toBeInTheDocument();
      });
    });

    it('should show error when passwords do not match', async () => {
      const user = userEvent.setup();
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      
      await user.type(passwordInput, 'password123');
      await user.type(confirmInput, 'different123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/passwords must match/i)).toBeInTheDocument();
      });
    });

    it('should accept matching passwords', async () => {
      const user = userEvent.setup();
      authService.authService.resetPassword.mockResolvedValue({ success: true });
      
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      
      await user.type(passwordInput, 'password123');
      await user.type(confirmInput, 'password123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(authService.authService.resetPassword).toHaveBeenCalled();
      });
    });
  });

  describe('Password Visibility Toggle', () => {
    it('should toggle new password visibility', async () => {
      const user = userEvent.setup();
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      expect(passwordInput).toHaveAttribute('type', 'password');

      const toggleButtons = screen.getAllByRole('button');
      const passwordToggle = toggleButtons.find(btn => 
        btn.querySelector('[data-testid="VisibilityIcon"]') || 
        btn.querySelector('[data-testid="VisibilityOffIcon"]')
      );

      if (passwordToggle) {
        await user.click(passwordToggle);
        expect(passwordInput).toHaveAttribute('type', 'text');

        await user.click(passwordToggle);
        expect(passwordInput).toHaveAttribute('type', 'password');
      }
    });

    it('should toggle confirm password visibility independently', async () => {
      const user = userEvent.setup();
      renderComponent();

      const confirmInput = screen.getByLabelText(/confirm password/i);
      expect(confirmInput).toHaveAttribute('type', 'password');

      const toggleButtons = screen.getAllByRole('button');
      const visibilityButtons = toggleButtons.filter(btn => 
        btn.querySelector('[data-testid="VisibilityIcon"]') || 
        btn.querySelector('[data-testid="VisibilityOffIcon"]')
      );

      if (visibilityButtons.length >= 2) {
        await user.click(visibilityButtons[1]);
        expect(confirmInput).toHaveAttribute('type', 'text');
      }
    });
  });

  describe('Form Submission', () => {
    it('should disable submit button while submitting', async () => {
      const user = userEvent.setup();
      authService.authService.resetPassword.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 100))
      );
      
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      
      await user.type(passwordInput, 'password123');
      await user.type(confirmInput, 'password123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      expect(submitButton).toBeDisabled();
      expect(screen.getByText(/resetting/i)).toBeInTheDocument();
    });

    it('should show success message on successful submission', async () => {
      const user = userEvent.setup();
      authService.authService.resetPassword.mockResolvedValue({ success: true });
      
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      
      await user.type(passwordInput, 'password123');
      await user.type(confirmInput, 'password123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/your password has been reset successfully/i)).toBeInTheDocument();
      });
    });

    it('should show error message on failed submission', async () => {
      const user = userEvent.setup();
      authService.authService.resetPassword.mockRejectedValue({
        response: { data: { message: 'Invalid or expired token' } }
      });
      
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      
      await user.type(passwordInput, 'password123');
      await user.type(confirmInput, 'password123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/invalid or expired token/i)).toBeInTheDocument();
      });
    });

    it('should show generic error message when no specific error provided', async () => {
      const user = userEvent.setup();
      authService.authService.resetPassword.mockRejectedValue(new Error('Network error'));
      
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      
      await user.type(passwordInput, 'password123');
      await user.type(confirmInput, 'password123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/failed to reset password/i)).toBeInTheDocument();
      });
    });
  });

  describe('Form State Management', () => {
    it('should disable all inputs while submitting', async () => {
      const user = userEvent.setup();
      authService.authService.resetPassword.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 100))
      );
      
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      
      await user.type(passwordInput, 'password123');
      await user.type(confirmInput, 'password123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      expect(passwordInput).toBeDisabled();
      expect(confirmInput).toBeDisabled();
    });

    it('should disable visibility toggle buttons while submitting', async () => {
      const user = userEvent.setup();
      authService.authService.resetPassword.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 100))
      );
      
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      
      await user.type(passwordInput, 'password123');
      await user.type(confirmInput, 'password123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      const toggleButtons = screen.getAllByRole('button').filter(btn => 
        btn.querySelector('[data-testid="VisibilityIcon"]') || 
        btn.querySelector('[data-testid="VisibilityOffIcon"]')
      );

      toggleButtons.forEach(btn => {
        expect(btn).toBeDisabled();
      });
    });

    it('should clear error when resubmitting', async () => {
      const user = userEvent.setup();
      authService.authService.resetPassword
        .mockRejectedValueOnce({
          response: { data: { message: 'Invalid token' } }
        })
        .mockResolvedValueOnce({ success: true });
      
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      
      await user.type(passwordInput, 'password123');
      await user.type(confirmInput, 'password123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/invalid token/i)).toBeInTheDocument();
      });

      // Resubmit
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText(/invalid token/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Success State', () => {
    it('should hide form after successful submission', async () => {
      const user = userEvent.setup();
      authService.authService.resetPassword.mockResolvedValue({ success: true });
      
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      const confirmInput = screen.getByLabelText(/confirm password/i);
      
      await user.type(passwordInput, 'password123');
      await user.type(confirmInput, 'password123');

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByLabelText(/new password/i)).not.toBeInTheDocument();
        expect(screen.queryByLabelText(/confirm password/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper labels for form fields', () => {
      renderComponent();

      expect(screen.getByLabelText(/new password/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    });

    it('should show helper text for validation errors', async () => {
      const user = userEvent.setup();
      renderComponent();

      const submitButton = screen.getByRole('button', { name: /reset password/i });
      await user.click(submitButton);

      await waitFor(() => {
        const passwordInput = screen.getByLabelText(/new password/i);
        expect(passwordInput).toHaveAttribute('aria-invalid', 'true');
      });
    });

    it('should autofocus password input on mount', () => {
      renderComponent();

      const passwordInput = screen.getByLabelText(/new password/i);
      expect(passwordInput).toHaveFocus();
    });
  });
});
