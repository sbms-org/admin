import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import PaymentSettings from './PaymentSettings';
import { settingsService } from '../../services/settings';
import toast from 'react-hot-toast';

// Mock dependencies
vi.mock('../../services/settings');
vi.mock('react-hot-toast');

describe('PaymentSettings', () => {
  const mockSettings = {
    success: true,
    data: {
      paymentGateway: 'chapa',
      platformCommissionRate: 10,
      sellerCommissionRate: 90,
      minimumOrderAmount: 100,
      taxRate: 15,
      taxEnabled: true
    }
  };

  beforeEach(() => {
    vi.clearAllMocks();
    settingsService.getSettings.mockResolvedValue(mockSettings);
  });

  it('renders payment settings form', async () => {
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByText('Payment Settings')).toBeInTheDocument();
    });
    
    expect(screen.getByText('Configure payment gateway and commission settings')).toBeInTheDocument();
  });

  it('loads and displays existing settings', async () => {
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(settingsService.getSettings).toHaveBeenCalled();
    });

    await waitFor(() => {
      const gatewayField = screen.getByLabelText(/payment gateway/i);
      expect(gatewayField).toHaveValue('chapa');
    });
  });

  it('displays loading state initially', () => {
    render(<PaymentSettings />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('handles input changes', async () => {
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/platform commission rate/i)).toBeInTheDocument();
    });

    const commissionInput = screen.getByLabelText(/platform commission rate/i);
    fireEvent.change(commissionInput, { target: { value: '15' } });
    
    expect(commissionInput).toHaveValue(15);
  });

  it('validates commission rate range', async () => {
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/platform commission rate/i)).toBeInTheDocument();
    });

    const commissionInput = screen.getByLabelText(/platform commission rate/i);
    fireEvent.change(commissionInput, { target: { value: '150' } });
    
    const saveButton = screen.getByRole('button', { name: /save settings/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Platform commission rate must be between 0 and 100');
    });
  });

  it('validates minimum order amount', async () => {
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/minimum order amount/i)).toBeInTheDocument();
    });

    const amountInput = screen.getByLabelText(/minimum order amount/i);
    fireEvent.change(amountInput, { target: { value: '-10' } });
    
    const saveButton = screen.getByRole('button', { name: /save settings/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Minimum order amount must be a positive number');
    });
  });

  it('validates tax rate range', async () => {
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/tax rate/i)).toBeInTheDocument();
    });

    const taxInput = screen.getByLabelText(/tax rate/i);
    fireEvent.change(taxInput, { target: { value: '150' } });
    
    const saveButton = screen.getByRole('button', { name: /save settings/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Tax rate must be between 0 and 100');
    });
  });

  it('submits form with valid data', async () => {
    settingsService.updateSettings.mockResolvedValue({ success: true });
    
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/platform commission rate/i)).toBeInTheDocument();
    });

    const commissionInput = screen.getByLabelText(/platform commission rate/i);
    fireEvent.change(commissionInput, { target: { value: '12' } });
    
    const saveButton = screen.getByRole('button', { name: /save settings/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(settingsService.updateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          platformCommissionRate: 12
        })
      );
    });

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Payment settings saved successfully');
    });
  });

  it('handles save error', async () => {
    settingsService.updateSettings.mockRejectedValue(new Error('Save failed'));
    
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/platform commission rate/i)).toBeInTheDocument();
    });

    const saveButton = screen.getByRole('button', { name: /save settings/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to save payment settings');
    });
  });

  it('resets form to original values', async () => {
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/platform commission rate/i)).toBeInTheDocument();
    });

    const commissionInput = screen.getByLabelText(/platform commission rate/i);
    fireEvent.change(commissionInput, { target: { value: '25' } });
    expect(commissionInput).toHaveValue(25);

    const resetButton = screen.getByRole('button', { name: /reset/i });
    fireEvent.click(resetButton);

    await waitFor(() => {
      expect(settingsService.getSettings).toHaveBeenCalledTimes(2);
    });
  });

  it('displays all payment gateway options', async () => {
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/payment gateway/i)).toBeInTheDocument();
    });

    const gatewaySelect = screen.getByLabelText(/payment gateway/i);
    fireEvent.mouseDown(gatewaySelect);

    await waitFor(() => {
      expect(screen.getByText('Chapa')).toBeInTheDocument();
      expect(screen.getByText('Stripe')).toBeInTheDocument();
      expect(screen.getByText('PayPal')).toBeInTheDocument();
      expect(screen.getByText('Flutterwave')).toBeInTheDocument();
    });
  });

  it('displays information note about commission rates', async () => {
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByText(/Commission rates and tax settings will be applied to all new orders/i)).toBeInTheDocument();
    });
  });

  it('handles load error gracefully', async () => {
    settingsService.getSettings.mockRejectedValue(new Error('Load failed'));
    
    render(<PaymentSettings />);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to load payment settings');
    });
  });

  it('disables save button while saving', async () => {
    settingsService.updateSettings.mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
    );
    
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/platform commission rate/i)).toBeInTheDocument();
    });

    const saveButton = screen.getByRole('button', { name: /save settings/i });
    fireEvent.click(saveButton);

    expect(saveButton).toBeDisabled();
    expect(screen.getByText(/saving\.\.\./i)).toBeInTheDocument();

    await waitFor(() => {
      expect(saveButton).not.toBeDisabled();
    });
  });

  it('converts string inputs to numbers before submission', async () => {
    settingsService.updateSettings.mockResolvedValue({ success: true });
    
    render(<PaymentSettings />);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/platform commission rate/i)).toBeInTheDocument();
    });

    const commissionInput = screen.getByLabelText(/platform commission rate/i);
    const taxInput = screen.getByLabelText(/tax rate/i);
    
    fireEvent.change(commissionInput, { target: { value: '12.5' } });
    fireEvent.change(taxInput, { target: { value: '15.75' } });
    
    const saveButton = screen.getByRole('button', { name: /save settings/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(settingsService.updateSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          platformCommissionRate: 12.5,
          taxRate: 15.75
        })
      );
    });
  });
});
