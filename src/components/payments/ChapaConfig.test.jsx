import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ChapaConfig from './ChapaConfig';
import { paymentService } from '../../services/payments';
import * as toast from '../../utils/toast';

// Mock the payment service
vi.mock('../../services/payments', () => ({
  paymentService: {
    updateChapaSettings: vi.fn()
  }
}));

// Mock the toast utility
vi.mock('../../utils/toast', () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

describe('ChapaConfig Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the configuration form', () => {
    render(<ChapaConfig />);
    
    expect(screen.getByText('Chapa Payment Gateway Configuration')).toBeInTheDocument();
    expect(screen.getByLabelText(/Public Key/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Secret Key/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Encryption Key/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Test Mode/i)).toBeInTheDocument();
  });

  it('displays webhook URL', () => {
    render(<ChapaConfig />);
    
    expect(screen.getByText(/Webhook URL:/i)).toBeInTheDocument();
    expect(screen.getByText(/\/api\/webhooks\/chapa/i)).toBeInTheDocument();
  });

  it('handles input changes for text fields', () => {
    render(<ChapaConfig />);
    
    const publicKeyInput = screen.getByLabelText(/Public Key/i);
    const secretKeyInput = screen.getByLabelText(/Secret Key/i);
    const encryptionKeyInput = screen.getByLabelText(/Encryption Key/i);
    
    fireEvent.change(publicKeyInput, { target: { value: 'test-public-key' } });
    fireEvent.change(secretKeyInput, { target: { value: 'test-secret-key' } });
    fireEvent.change(encryptionKeyInput, { target: { value: 'test-encryption-key' } });
    
    expect(publicKeyInput.value).toBe('test-public-key');
    expect(secretKeyInput.value).toBe('test-secret-key');
    expect(encryptionKeyInput.value).toBe('test-encryption-key');
  });

  it('handles test mode toggle', () => {
    render(<ChapaConfig />);
    
    const testModeSwitch = screen.getByRole('checkbox', { name: /Test Mode/i });
    
    expect(testModeSwitch).not.toBeChecked();
    
    fireEvent.click(testModeSwitch);
    
    expect(testModeSwitch).toBeChecked();
  });

  it('displays secret and encryption key fields as password type', () => {
    render(<ChapaConfig />);
    
    const secretKeyInput = screen.getByLabelText(/Secret Key/i);
    const encryptionKeyInput = screen.getByLabelText(/Encryption Key/i);
    
    expect(secretKeyInput).toHaveAttribute('type', 'password');
    expect(encryptionKeyInput).toHaveAttribute('type', 'password');
  });

  it('displays helper text for each field', () => {
    render(<ChapaConfig />);
    
    expect(screen.getByText(/Your Chapa public key for client-side integration/i)).toBeInTheDocument();
    expect(screen.getByText(/Your Chapa secret key \(kept secure on server\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Encryption key for securing payment data/i)).toBeInTheDocument();
    expect(screen.getByText(/Enable test mode to use Chapa sandbox environment/i)).toBeInTheDocument();
  });

  it('displays webhook configuration instructions', () => {
    render(<ChapaConfig />);
    
    expect(screen.getByText(/Configure this URL in your Chapa dashboard to receive payment notifications/i)).toBeInTheDocument();
  });

  it('displays info alert about configuration', () => {
    render(<ChapaConfig />);
    
    expect(screen.getByText(/Configure your Chapa payment gateway credentials/i)).toBeInTheDocument();
  });

  it('renders all form fields with proper attributes', () => {
    render(<ChapaConfig />);
    
    const publicKeyInput = screen.getByLabelText(/Public Key/i);
    const secretKeyInput = screen.getByLabelText(/Secret Key/i);
    const encryptionKeyInput = screen.getByLabelText(/Encryption Key/i);
    
    expect(publicKeyInput).toHaveAttribute('name', 'publicKey');
    expect(secretKeyInput).toHaveAttribute('name', 'secretKey');
    expect(encryptionKeyInput).toHaveAttribute('name', 'encryptionKey');
    
    expect(publicKeyInput).toHaveAttribute('placeholder', 'Enter your Chapa public key');
    expect(secretKeyInput).toHaveAttribute('placeholder', 'Enter your Chapa secret key');
    expect(encryptionKeyInput).toHaveAttribute('placeholder', 'Enter your Chapa encryption key');
  });

  // Task 8.3.2: Save functionality tests
  it('successfully saves configuration with valid data', async () => {
    paymentService.updateChapaSettings.mockResolvedValue({ success: true });
    
    render(<ChapaConfig />);
    
    const publicKeyInput = screen.getByLabelText(/Public Key/i);
    const secretKeyInput = screen.getByLabelText(/Secret Key/i);
    const encryptionKeyInput = screen.getByLabelText(/Encryption Key/i);
    const testModeSwitch = screen.getByRole('checkbox', { name: /Test Mode/i });
    const saveButton = screen.getByRole('button', { name: /Save Configuration/i });
    
    // Fill in all required fields
    fireEvent.change(publicKeyInput, { target: { value: 'pub_test_123' } });
    fireEvent.change(secretKeyInput, { target: { value: 'sec_test_456' } });
    fireEvent.change(encryptionKeyInput, { target: { value: 'enc_test_789' } });
    fireEvent.click(testModeSwitch);
    
    // Submit form
    fireEvent.click(saveButton);
    
    await waitFor(() => {
      expect(paymentService.updateChapaSettings).toHaveBeenCalledWith({
        publicKey: 'pub_test_123',
        secretKey: 'sec_test_456',
        encryptionKey: 'enc_test_789',
        testMode: true
      });
    });
    
    expect(toast.showToast.success).toHaveBeenCalledWith('Chapa configuration saved successfully');
  });

  it('handles API errors during save', async () => {
    const errorMessage = 'Failed to update settings';
    paymentService.updateChapaSettings.mockRejectedValue({
      response: {
        data: {
          message: errorMessage
        }
      }
    });
    
    render(<ChapaConfig />);
    
    const publicKeyInput = screen.getByLabelText(/Public Key/i);
    const secretKeyInput = screen.getByLabelText(/Secret Key/i);
    const encryptionKeyInput = screen.getByLabelText(/Encryption Key/i);
    const saveButton = screen.getByRole('button', { name: /Save Configuration/i });
    
    // Fill in all required fields
    fireEvent.change(publicKeyInput, { target: { value: 'pub_test_123' } });
    fireEvent.change(secretKeyInput, { target: { value: 'sec_test_456' } });
    fireEvent.change(encryptionKeyInput, { target: { value: 'enc_test_789' } });
    
    // Submit form
    fireEvent.click(saveButton);
    
    await waitFor(() => {
      expect(toast.showToast.error).toHaveBeenCalledWith(errorMessage);
    });
  });

  it('handles generic API errors with default message', async () => {
    paymentService.updateChapaSettings.mockRejectedValue(new Error('Network error'));
    
    render(<ChapaConfig />);
    
    const publicKeyInput = screen.getByLabelText(/Public Key/i);
    const secretKeyInput = screen.getByLabelText(/Secret Key/i);
    const encryptionKeyInput = screen.getByLabelText(/Encryption Key/i);
    const saveButton = screen.getByRole('button', { name: /Save Configuration/i });
    
    // Fill in all required fields
    fireEvent.change(publicKeyInput, { target: { value: 'pub_test_123' } });
    fireEvent.change(secretKeyInput, { target: { value: 'sec_test_456' } });
    fireEvent.change(encryptionKeyInput, { target: { value: 'enc_test_789' } });
    
    // Submit form
    fireEvent.click(saveButton);
    
    await waitFor(() => {
      expect(toast.showToast.error).toHaveBeenCalledWith('Failed to save configuration');
    });
  });

  it('shows loading state during save operation', async () => {
    paymentService.updateChapaSettings.mockResolvedValue({ success: true });
    
    render(<ChapaConfig />);
    
    const publicKeyInput = screen.getByLabelText(/Public Key/i);
    const secretKeyInput = screen.getByLabelText(/Secret Key/i);
    const encryptionKeyInput = screen.getByLabelText(/Encryption Key/i);
    const saveButton = screen.getByRole('button', { name: /Save Configuration/i });
    
    // Fill in all required fields
    fireEvent.change(publicKeyInput, { target: { value: 'pub_test_123' } });
    fireEvent.change(secretKeyInput, { target: { value: 'sec_test_456' } });
    fireEvent.change(encryptionKeyInput, { target: { value: 'enc_test_789' } });
    
    // Submit form
    fireEvent.click(saveButton);
    
    // Check loading state
    await waitFor(() => {
      expect(saveButton).toBeDisabled();
    });
    
    await waitFor(() => {
      expect(saveButton).not.toBeDisabled();
    });
  });

  it('marks all fields as required', () => {
    render(<ChapaConfig />);
    
    const publicKeyInput = screen.getByLabelText(/Public Key/i);
    const secretKeyInput = screen.getByLabelText(/Secret Key/i);
    const encryptionKeyInput = screen.getByLabelText(/Encryption Key/i);
    
    expect(publicKeyInput).toBeRequired();
    expect(secretKeyInput).toBeRequired();
    expect(encryptionKeyInput).toBeRequired();
  });
});
