import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import ForgotPassword from './ForgotPassword';
import * as authService from '../../services/auth';

// Mock the auth service
vi.mock('../../services/auth', () => ({
  authService: {
    forgotPassword: vi.fn()
  }
}));

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

const renderComponent = () => {
  return render(
    <BrowserRouter>
      <ForgotPassword />
    </BrowserRouter>
  );
};

describe('ForgotPassword Form Validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Email Field Validation', () => {
    it('should show error when email is empty', async () => {
      const user = userEvent.setup();
      renderComponent();

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/email is required/i)).toBeInTheDocument();
      });
    });

    it('should show error for invalid email format', async () => {
      const user = userEvent.setup();
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'invalid-email');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
      });
    });

    it('should accept valid email format', async () => {
      const user = userEvent.setup();
      authService.authService.forgotPassword.mockResolvedValue({ success: true });
      
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'admin@example.com');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(authService.authService.forgotPassword).toHaveBeenCalledWith('admin@example.com');
      });
    });
  });

  describe('Form Submission', () => {
    it('should disable submit button while submitting', async () => {
      const user = userEvent.setup();
      authService.authService.forgotPassword.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 100))
      );
      
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'admin@example.com');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      expect(submitButton).toBeDisabled();
      expect(screen.getByText(/sending/i)).toBeInTheDocument();
    });

    it('should show success message on successful submission', async () => {
      const user = userEvent.setup();
      authService.authService.forgotPassword.mockResolvedValue({ success: true });
      
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'admin@example.com');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/password reset link has been sent to your email/i)).toBeInTheDocument();
      });
    });

    it('should show error message on failed submission', async () => {
      const user = userEvent.setup();
      authService.authService.forgotPassword.mockRejectedValue({
        response: { data: { message: 'Email not found' } }
      });
      
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'nonexistent@example.com');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/email not found/i)).toBeInTheDocument();
      });
    });

    it('should show generic error message when no specific error provided', async () => {
      const user = userEvent.setup();
      authService.authService.forgotPassword.mockRejectedValue(new Error('Network error'));
      
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'admin@example.com');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/failed to send reset link/i)).toBeInTheDocument();
      });
    });
  });

  describe('Form State Management', () => {
    it('should disable email input while submitting', async () => {
      const user = userEvent.setup();
      authService.authService.forgotPassword.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 100))
      );
      
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'admin@example.com');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      expect(emailInput).toBeDisabled();
    });

    it('should disable back to login button while submitting', async () => {
      const user = userEvent.setup();
      authService.authService.forgotPassword.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 100))
      );
      
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'admin@example.com');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      const backButton = screen.getByRole('button', { name: /back to login/i });
      expect(backButton).toBeDisabled();
    });

    it('should clear error when resubmitting', async () => {
      const user = userEvent.setup();
      authService.authService.forgotPassword
        .mockRejectedValueOnce({
          response: { data: { message: 'Email not found' } }
        })
        .mockResolvedValueOnce({ success: true });
      
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'wrong@example.com');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/email not found/i)).toBeInTheDocument();
      });

      // Clear and type new email
      await user.clear(emailInput);
      await user.type(emailInput, 'correct@example.com');
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByText(/email not found/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Success State', () => {
    it('should hide form after successful submission', async () => {
      const user = userEvent.setup();
      authService.authService.forgotPassword.mockResolvedValue({ success: true });
      
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'admin@example.com');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByLabelText(/email/i)).not.toBeInTheDocument();
      });
    });

    it('should show back to login button after success', async () => {
      const user = userEvent.setup();
      authService.authService.forgotPassword.mockResolvedValue({ success: true });
      
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'admin@example.com');

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      await waitFor(() => {
        const backButton = screen.getByRole('button', { name: /back to login/i });
        expect(backButton).toBeEnabled();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper labels for form fields', () => {
      renderComponent();

      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    });

    it('should show helper text for validation errors', async () => {
      const user = userEvent.setup();
      renderComponent();

      const submitButton = screen.getByRole('button', { name: /send reset link/i });
      await user.click(submitButton);

      await waitFor(() => {
        const emailInput = screen.getByLabelText(/email/i);
        expect(emailInput).toHaveAttribute('aria-invalid', 'true');
      });
    });

    it('should autofocus email input on mount', () => {
      renderComponent();

      const emailInput = screen.getByLabelText(/email/i);
      expect(emailInput).toHaveFocus();
    });
  });
});
