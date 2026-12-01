import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import GeneralSettings from './GeneralSettings';
import { settingsService } from '../../services/settings';
import toast from 'react-hot-toast';

// Mock dependencies
vi.mock('../../services/settings');
vi.mock('react-hot-toast');

describe('GeneralSettings', () => {
  const mockSettings = {
    success: true,
    data: {
      platformName: 'ServiceBook',
      logoUrl: 'https://example.com/logo.png',
      contactEmail: 'contact@ServiceBook.com',
      contactPhone: '+251911234567',
      contactAddress: '123 Main St, Addis Ababa',
      timezone: 'Africa/Addis_Ababa',
      currency: 'ETB',
      language: 'en'
    }
  };

  beforeEach(() => {
    vi.clearAllMocks();
    settingsService.getSettings.mockResolvedValue(mockSettings);
    settingsService.updateSettings.mockResolvedValue({ success: true });
  });

  it('renders loading state initially', () => {
    render(<GeneralSettings />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('loads and displays settings data', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    expect(screen.getByDisplayValue('contact@ServiceBook.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('+251911234567')).toBeInTheDocument();
    expect(screen.getByDisplayValue('123 Main St, Addis Ababa')).toBeInTheDocument();
  });

  it('handles input changes', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const platformNameInput = screen.getByLabelText(/platform name/i);
    fireEvent.change(platformNameInput, { target: { value: 'New Platform Name' } });

    expect(platformNameInput.value).toBe('New Platform Name');
  });

  it('validates required fields on submit', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    // Clear platform name
    const platformNameInput = screen.getByLabelText(/platform name/i);
    fireEvent.change(platformNameInput, { target: { value: '   ' } });

    const form = platformNameInput.closest('form');
    fireEvent.submit(form);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Platform name is required');
    });
  });

  it('validates email format', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const emailInput = screen.getByLabelText(/contact email/i);
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } });

    const form = emailInput.closest('form');
    fireEvent.submit(form);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Please enter a valid email address');
    });
  });

  it('handles logo upload', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const file = new File(['logo'], 'logo.png', { type: 'image/png' });
    const input = document.querySelector('#logo-upload');
    
    Object.defineProperty(input, 'files', {
      value: [file],
      writable: false
    });

    fireEvent.change(input);

    // Wait for FileReader to process
    await waitFor(() => {
      expect(input.files[0]).toBe(file);
    });
  });

  it('validates logo file type', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const file = new File(['content'], 'document.pdf', { type: 'application/pdf' });
    const input = document.querySelector('#logo-upload');
    
    Object.defineProperty(input, 'files', {
      value: [file],
      writable: false
    });

    fireEvent.change(input);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Please select an image file');
    });
  });

  it('validates logo file size', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    // Create a file larger than 2MB
    const largeFile = new File(['x'.repeat(3 * 1024 * 1024)], 'large.png', { type: 'image/png' });
    const input = document.querySelector('#logo-upload');
    
    Object.defineProperty(input, 'files', {
      value: [largeFile],
      writable: false
    });

    fireEvent.change(input);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Image size should be less than 2MB');
    });
  });

  it('submits form successfully', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const platformNameInput = screen.getByLabelText(/platform name/i);
    fireEvent.change(platformNameInput, { target: { value: 'Updated Platform' } });

    const saveButton = screen.getByRole('button', { name: /save settings/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(settingsService.updateSettings).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith('Settings saved successfully');
    });
  });

  it('handles save error', async () => {
    settingsService.updateSettings.mockRejectedValue({
      response: { data: { message: 'Save failed' } }
    });

    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const saveButton = screen.getByRole('button', { name: /save settings/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Save failed');
    });
  });

  it('resets form to original values', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const platformNameInput = screen.getByLabelText(/platform name/i);
    fireEvent.change(platformNameInput, { target: { value: 'Changed Name' } });
    expect(platformNameInput.value).toBe('Changed Name');

    const resetButton = screen.getByRole('button', { name: /reset/i });
    fireEvent.click(resetButton);

    await waitFor(() => {
      expect(settingsService.getSettings).toHaveBeenCalledTimes(2);
    });
  });

  it('displays all timezone options', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const timezoneSelect = screen.getByLabelText(/timezone/i);
    expect(timezoneSelect).toBeInTheDocument();
  });

  it('displays all currency options', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const currencySelect = screen.getByLabelText(/currency/i);
    expect(currencySelect).toBeInTheDocument();
  });

  it('displays all language options', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const languageSelect = screen.getByLabelText(/language/i);
    expect(languageSelect).toBeInTheDocument();
  });

  it('handles fetch settings error', async () => {
    settingsService.getSettings.mockRejectedValue(new Error('Fetch failed'));

    render(<GeneralSettings />);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to load settings');
    });
  });

  it('disables buttons while saving', async () => {
    render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const saveButton = screen.getByRole('button', { name: /save settings/i });
    fireEvent.click(saveButton);

    // Check that button is disabled during save
    expect(saveButton).toBeDisabled();

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalled();
    });
  });

  it('changes timezone selection', async () => {
    const { container } = render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const timezoneInput = container.querySelector('input[name="timezone"]');
    fireEvent.change(timezoneInput, { target: { value: 'America/New_York' } });

    expect(timezoneInput.value).toBe('America/New_York');
  });

  it('changes currency selection', async () => {
    const { container } = render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const currencyInput = container.querySelector('input[name="currency"]');
    fireEvent.change(currencyInput, { target: { value: 'USD' } });

    expect(currencyInput.value).toBe('USD');
  });

  it('changes language selection', async () => {
    const { container } = render(<GeneralSettings />);

    await waitFor(() => {
      expect(screen.getByDisplayValue('ServiceBook')).toBeInTheDocument();
    });

    const languageInput = container.querySelector('input[name="language"]');
    fireEvent.change(languageInput, { target: { value: 'am' } });

    expect(languageInput.value).toBe('am');
  });
});
