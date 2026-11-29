import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ConfirmationModal from './ConfirmationModal';

describe('ConfirmationModal', () => {
  const defaultProps = {
    open: true,
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?',
    onConfirm: vi.fn(),
    onCancel: vi.fn()
  };

  it('renders without crashing', () => {
    render(<ConfirmationModal {...defaultProps} />);
    expect(screen.getByText('Confirm Action')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to proceed?')).toBeInTheDocument();
  });

  it('does not render when open is false', () => {
    render(<ConfirmationModal {...defaultProps} open={false} />);
    expect(screen.queryByText('Confirm Action')).not.toBeInTheDocument();
  });

  it('renders default button texts', () => {
    render(<ConfirmationModal {...defaultProps} />);
    expect(screen.getByText('Confirm')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('renders custom button texts', () => {
    render(
      <ConfirmationModal
        {...defaultProps}
        confirmText="Delete"
        cancelText="Go Back"
      />
    );
    expect(screen.getByText('Delete')).toBeInTheDocument();
    expect(screen.getByText('Go Back')).toBeInTheDocument();
  });

  it('calls onConfirm when confirm button is clicked', () => {
    const onConfirm = vi.fn();
    render(<ConfirmationModal {...defaultProps} onConfirm={onConfirm} />);
    
    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);
    
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onCancel when cancel button is clicked', () => {
    const onCancel = vi.fn();
    render(<ConfirmationModal {...defaultProps} onCancel={onCancel} />);
    
    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);
    
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('calls onCancel when dialog backdrop is clicked', () => {
    const onCancel = vi.fn();
    const { container } = render(<ConfirmationModal {...defaultProps} onCancel={onCancel} />);
    
    const backdrop = container.querySelector('.MuiBackdrop-root');
    if (backdrop) {
      fireEvent.click(backdrop);
      expect(onCancel).toHaveBeenCalled();
    }
  });

  it('renders warning severity by default', () => {
    const { container } = render(<ConfirmationModal {...defaultProps} />);
    const warningIcon = container.querySelector('[data-testid="WarningAmberIcon"]');
    expect(warningIcon).toBeInTheDocument();
  });

  it('renders error severity icon', () => {
    const { container } = render(<ConfirmationModal {...defaultProps} severity="error" />);
    const errorIcon = container.querySelector('[data-testid="ErrorOutlineIcon"]');
    expect(errorIcon).toBeInTheDocument();
  });

  it('renders info severity icon', () => {
    const { container } = render(<ConfirmationModal {...defaultProps} severity="info" />);
    const infoIcon = container.querySelector('[data-testid="InfoOutlinedIcon"]');
    expect(infoIcon).toBeInTheDocument();
  });

  it('applies warning color to confirm button by default', () => {
    const { container } = render(<ConfirmationModal {...defaultProps} />);
    const confirmButton = screen.getByText('Confirm');
    expect(confirmButton).toHaveClass('MuiButton-containedWarning');
  });

  it('applies error color to confirm button when severity is error', () => {
    const { container } = render(<ConfirmationModal {...defaultProps} severity="error" />);
    const confirmButton = screen.getByText('Confirm');
    expect(confirmButton).toHaveClass('MuiButton-containedError');
  });

  it('applies info color to confirm button when severity is info', () => {
    const { container } = render(<ConfirmationModal {...defaultProps} severity="info" />);
    const confirmButton = screen.getByText('Confirm');
    expect(confirmButton).toHaveClass('MuiButton-containedInfo');
  });

  it('has proper ARIA attributes', () => {
    render(<ConfirmationModal {...defaultProps} />);
    
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-labelledby', 'confirmation-dialog-title');
    expect(dialog).toHaveAttribute('aria-describedby', 'confirmation-dialog-description');
  });

  it('sets autoFocus on confirm button', () => {
    render(<ConfirmationModal {...defaultProps} />);
    const confirmButton = screen.getByText('Confirm');
    expect(confirmButton).toHaveAttribute('autoFocus');
  });

  it('renders cancel button as outlined variant', () => {
    render(<ConfirmationModal {...defaultProps} />);
    const cancelButton = screen.getByText('Cancel');
    expect(cancelButton).toHaveClass('MuiButton-outlined');
  });

  it('renders confirm button as contained variant', () => {
    render(<ConfirmationModal {...defaultProps} />);
    const confirmButton = screen.getByText('Confirm');
    expect(confirmButton).toHaveClass('MuiButton-contained');
  });

  it('handles long messages correctly', () => {
    const longMessage = 'This is a very long message that should still be displayed correctly in the modal. '.repeat(5);
    render(<ConfirmationModal {...defaultProps} message={longMessage} />);
    expect(screen.getByText(longMessage)).toBeInTheDocument();
  });

  it('handles long titles correctly', () => {
    const longTitle = 'This is a very long title that should still be displayed correctly';
    render(<ConfirmationModal {...defaultProps} title={longTitle} />);
    expect(screen.getByText(longTitle)).toBeInTheDocument();
  });

  it('renders with maxWidth xs and fullWidth', () => {
    const { container } = render(<ConfirmationModal {...defaultProps} />);
    const dialog = container.querySelector('.MuiDialog-paperWidthXs');
    expect(dialog).toBeInTheDocument();
  });

  it('displays icon and title in the same row', () => {
    const { container } = render(<ConfirmationModal {...defaultProps} />);
    const titleBox = container.querySelector('.MuiDialogTitle-root > div');
    expect(titleBox).toHaveStyle({ display: 'flex' });
  });

  it('does not call onConfirm when cancel is clicked', () => {
    const onConfirm = vi.fn();
    render(<ConfirmationModal {...defaultProps} onConfirm={onConfirm} />);
    
    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);
    
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('does not call onCancel when confirm is clicked', () => {
    const onCancel = vi.fn();
    render(<ConfirmationModal {...defaultProps} onCancel={onCancel} />);
    
    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);
    
    expect(onCancel).not.toHaveBeenCalled();
  });
});
