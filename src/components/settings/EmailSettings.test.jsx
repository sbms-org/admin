import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import EmailSettings from './EmailSettings';
import { settingsService } from '../../services/settings';
import toast from 'react-hot-toast';

// Mock dependencies
vi.mock('../../services/settings');
vi.mock('react-hot-toast');

describe('EmailSettings', () => {
  const mockSettings = {
    success: true,
    data: {
      smtpConfig: {
        host: 'smtp.gmail.com',
        port: 587,
        secure: true,
        username: 'test@example.com',
        fromEmail: 'noreply@ServiceBook.com',
        fromName: 'ServiceBook'
      },
      emailTemplates: {
        welcome: {
          subject: 'Welcome to ServiceBook',
          body: 'Hello {{userName}}, welcome to {{platformName}}!'
        },
        orderConfirmation: {
          subject: 'Order Confirmation',
          body: 'Your order {{orderNumber}} has been confirmed.'
        }
      },
      notificationPreferences: {
        newUserRegistration: true,
        newSellerApplication: true,
        newOrder: false,
        lowStock: true
      }
    }
  };

  beforeEach(() => {
    vi.clearAllMocks();
    settingsService.getSettings.mockResolvedValue(mockSettings);
  });

  describe('Component Rendering', () => {
    it('should render loading state initially', () => {
      render(<EmailSettings />);
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('should render all main sections after loading', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        expect(screen.getByText('SMTP Configuration')).toBeInTheDocument();
        expect(screen.getByText('Email Templates')).toBeInTheDocument();
        expect(screen.getByText('Notification Preferences')).toBeInTheDocument();
      });
    });

    it('should display error toast if settings fetch fails', async () => {
      settingsService.getSettings.mockRejectedValue(new Error('Failed to fetch'));
      
      render(<EmailSettings />);

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Failed to load email settings');
      });
    });
  });

  describe('SMTP Configuration', () => {
    it('should render all SMTP configuration fields', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        expect(screen.getByLabelText(/SMTP Host/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/SMTP Port/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/SMTP Username/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/SMTP Password/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/From Email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/From Name/i)).toBeInTheDocument();
      });
    });

    it('should populate SMTP fields with fetched data', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        expect(screen.getByLabelText(/SMTP Host/i)).toHaveValue('smtp.gmail.com');
        expect(screen.getByLabelText(/SMTP Port/i)).toHaveValue(587);
        expect(screen.getByLabelText(/SMTP Username/i)).toHaveValue('test@example.com');
        expect(screen.getByLabelText(/From Email/i)).toHaveValue('noreply@ServiceBook.com');
        expect(screen.getByLabelText(/From Name/i)).toHaveValue('ServiceBook');
      });
    });

    it('should not populate password field for security', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        expect(screen.getByLabelText(/SMTP Password/i)).toHaveValue('');
      });
    });

    it('should update SMTP fields on input change', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const hostInput = screen.getByLabelText(/SMTP Host/i);
        fireEvent.change(hostInput, { target: { value: 'smtp.newhost.com' } });
        expect(hostInput).toHaveValue('smtp.newhost.com');
      });
    });

    it('should toggle secure connection checkbox', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const secureCheckbox = screen.getByLabelText(/Use Secure Connection/i);
        expect(secureCheckbox).toBeChecked();
        
        fireEvent.click(secureCheckbox);
        expect(secureCheckbox).not.toBeChecked();
      });
    });

    it('should render test connection button', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        expect(screen.getByText(/Test SMTP Connection/i)).toBeInTheDocument();
      });
    });

    it('should test SMTP connection successfully', async () => {
      settingsService.testEmailConnection = vi.fn().mockResolvedValue({ success: true });
      
      render(<EmailSettings />);

      await waitFor(() => {
        const testButton = screen.getByText(/Test SMTP Connection/i);
        fireEvent.click(testButton);
      });

      await waitFor(() => {
        expect(settingsService.testEmailConnection).toHaveBeenCalled();
        expect(toast.success).toHaveBeenCalledWith('SMTP connection successful!');
      });
    });

    it('should handle test connection failure', async () => {
      settingsService.testEmailConnection = vi.fn().mockResolvedValue({ 
        success: false, 
        message: 'Connection failed' 
      });
      
      render(<EmailSettings />);

      await waitFor(() => {
        const testButton = screen.getByText(/Test SMTP Connection/i);
        fireEvent.click(testButton);
      });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Connection failed');
      });
    });
  });

  describe('Email Templates', () => {
    it('should render all email template accordions', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        expect(screen.getByText('Welcome Email')).toBeInTheDocument();
        expect(screen.getByText('Order Confirmation')).toBeInTheDocument();
        expect(screen.getByText('Order Shipped')).toBeInTheDocument();
        expect(screen.getByText('Password Reset')).toBeInTheDocument();
        expect(screen.getByText('Seller Approval')).toBeInTheDocument();
      });
    });

    it('should expand template accordion on click', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const welcomeTemplate = screen.getByText('Welcome Email');
        fireEvent.click(welcomeTemplate);
      });

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/Enter subject for welcome email/i)).toBeInTheDocument();
      });
    });

    it('should display available variables for each template', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const welcomeTemplate = screen.getByText('Welcome Email');
        fireEvent.click(welcomeTemplate);
      });

      await waitFor(() => {
        expect(screen.getByText('{{userName}}')).toBeInTheDocument();
        expect(screen.getByText('{{platformName}}')).toBeInTheDocument();
        expect(screen.getByText('{{loginUrl}}')).toBeInTheDocument();
      });
    });

    it('should populate template fields with fetched data', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const welcomeTemplate = screen.getByText('Welcome Email');
        fireEvent.click(welcomeTemplate);
      });

      await waitFor(() => {
        const subjectInput = screen.getByLabelText(/Subject/i);
        expect(subjectInput).toHaveValue('Welcome to ServiceBook');
      });
    });

    it('should update template subject on input change', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const welcomeTemplate = screen.getByText('Welcome Email');
        fireEvent.click(welcomeTemplate);
      });

      await waitFor(() => {
        const subjectInput = screen.getByLabelText(/Subject/i);
        fireEvent.change(subjectInput, { target: { value: 'New Welcome Subject' } });
        expect(subjectInput).toHaveValue('New Welcome Subject');
      });
    });

    it('should update template body on input change', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const welcomeTemplate = screen.getByText('Welcome Email');
        fireEvent.click(welcomeTemplate);
      });

      await waitFor(() => {
        const bodyInput = screen.getByLabelText(/Email Body/i);
        fireEvent.change(bodyInput, { target: { value: 'New email body' } });
        expect(bodyInput).toHaveValue('New email body');
      });
    });
  });

  describe('Notification Preferences', () => {
    it('should render all notification preference checkboxes', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        expect(screen.getByText('New User Registration')).toBeInTheDocument();
        expect(screen.getByText('New Seller Application')).toBeInTheDocument();
        expect(screen.getByText('New Order')).toBeInTheDocument();
        expect(screen.getByText('Low Stock Alert')).toBeInTheDocument();
        expect(screen.getByText('Payment Failed')).toBeInTheDocument();
      });
    });

    it('should populate notification preferences with fetched data', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const newUserCheckbox = screen.getByLabelText(/New User Registration/i);
        const newOrderCheckbox = screen.getByLabelText(/New Order/i);
        
        expect(newUserCheckbox).toBeChecked();
        expect(newOrderCheckbox).not.toBeChecked();
      });
    });

    it('should toggle notification preference on click', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const newOrderCheckbox = screen.getByLabelText(/New Order/i);
        expect(newOrderCheckbox).not.toBeChecked();
        
        fireEvent.click(newOrderCheckbox);
        expect(newOrderCheckbox).toBeChecked();
      });
    });
  });

  describe('Form Validation', () => {
    it('should show error if SMTP host is empty', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const hostInput = screen.getByLabelText(/SMTP Host/i);
        fireEvent.change(hostInput, { target: { value: '' } });
        
        const saveButton = screen.getByText(/Save Email Settings/i);
        fireEvent.click(saveButton);
      });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('SMTP host is required');
      });
    });

    it('should show error if SMTP port is empty', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const portInput = screen.getByLabelText(/SMTP Port/i);
        fireEvent.change(portInput, { target: { value: '' } });
        
        const saveButton = screen.getByText(/Save Email Settings/i);
        fireEvent.click(saveButton);
      });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('SMTP port is required');
      });
    });

    it('should show error if SMTP port is invalid', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const portInput = screen.getByLabelText(/SMTP Port/i);
        fireEvent.change(portInput, { target: { value: '99999' } });
        
        const saveButton = screen.getByText(/Save Email Settings/i);
        fireEvent.click(saveButton);
      });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('SMTP port must be between 1 and 65535');
      });
    });

    it('should show error if from email is invalid', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const emailInput = screen.getByLabelText(/From Email/i);
        fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
        
        const saveButton = screen.getByText(/Save Email Settings/i);
        fireEvent.click(saveButton);
      });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Please enter a valid from email address');
      });
    });
  });

  describe('Form Submission', () => {
    it('should save settings successfully', async () => {
      settingsService.updateSettings = vi.fn().mockResolvedValue({ success: true });
      
      render(<EmailSettings />);

      await waitFor(() => {
        const saveButton = screen.getByText(/Save Email Settings/i);
        fireEvent.click(saveButton);
      });

      await waitFor(() => {
        expect(settingsService.updateSettings).toHaveBeenCalled();
        expect(toast.success).toHaveBeenCalledWith('Email settings saved successfully');
      });
    });

    it('should handle save failure', async () => {
      settingsService.updateSettings = vi.fn().mockResolvedValue({ 
        success: false, 
        message: 'Save failed' 
      });
      
      render(<EmailSettings />);

      await waitFor(() => {
        const saveButton = screen.getByText(/Save Email Settings/i);
        fireEvent.click(saveButton);
      });

      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith('Save failed');
      });
    });

    it('should disable save button while saving', async () => {
      settingsService.updateSettings = vi.fn().mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
      );
      
      render(<EmailSettings />);

      await waitFor(() => {
        const saveButton = screen.getByText(/Save Email Settings/i);
        fireEvent.click(saveButton);
        
        expect(saveButton).toBeDisabled();
      });
    });

    it('should reset form on reset button click', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        const hostInput = screen.getByLabelText(/SMTP Host/i);
        fireEvent.change(hostInput, { target: { value: 'changed.host.com' } });
        
        const resetButton = screen.getByText(/Reset/i);
        fireEvent.click(resetButton);
      });

      await waitFor(() => {
        expect(settingsService.getSettings).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper labels for all form fields', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        expect(screen.getByLabelText(/SMTP Host/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/SMTP Port/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/SMTP Username/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/From Email/i)).toBeInTheDocument();
      });
    });

    it('should have helper text for important fields', async () => {
      render(<EmailSettings />);

      await waitFor(() => {
        expect(screen.getByText(/SMTP server hostname/i)).toBeInTheDocument();
        expect(screen.getByText(/Email address that appears as sender/i)).toBeInTheDocument();
      });
    });
  });
});
