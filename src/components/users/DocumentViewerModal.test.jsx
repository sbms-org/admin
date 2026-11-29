import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import DocumentViewerModal from './DocumentViewerModal';

describe('DocumentViewerModal', () => {
  const mockOnClose = vi.fn();

  const mockSellerWithDocuments = {
    id: 1,
    businessName: 'Test Business',
    fullName: 'John Doe',
    businessLicense: 'https://example.com/license.jpg',
    taxCertificate: 'https://example.com/tax.pdf',
    idDocument: 'https://example.com/id.png'
  };

  const mockSellerWithNestedDocuments = {
    id: 2,
    businessName: 'Another Business',
    seller: {
      businessName: 'Nested Business',
      businessLicense: 'https://example.com/nested-license.jpg',
      taxCertificate: 'https://example.com/nested-tax.pdf'
    }
  };

  const mockSellerWithArrayDocuments = {
    id: 3,
    businessName: 'Array Business',
    documents: [
      { name: 'Document 1', url: 'https://example.com/doc1.jpg' },
      { name: 'Document 2', url: 'https://example.com/doc2.pdf' },
      'https://example.com/doc3.png'
    ]
  };

  const mockSellerNoDocuments = {
    id: 4,
    businessName: 'No Docs Business',
    fullName: 'Jane Doe'
  };

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  it('renders nothing when seller is null', () => {
    const { container } = render(
      <DocumentViewerModal open={true} onClose={mockOnClose} seller={null} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders modal with seller business name in title', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    expect(screen.getByText(/Seller Documents - Test Business/i)).toBeInTheDocument();
  });

  it('displays alert when no documents are available', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerNoDocuments}
      />
    );

    expect(screen.getByText(/No documents available for this seller application/i)).toBeInTheDocument();
  });

  it('renders tabs for each document', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    expect(screen.getByRole('tab', { name: /Business License/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Tax Certificate/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /ID Document/i })).toBeInTheDocument();
  });

  it('switches tabs when clicked', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    const taxTab = screen.getByRole('tab', { name: /Tax Certificate/i });
    fireEvent.click(taxTab);

    // Check if the tab is selected (aria-selected="true")
    expect(taxTab).toHaveAttribute('aria-selected', 'true');
  });

  it('displays image for image documents', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    const image = screen.getByAltText('Business License');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'https://example.com/license.jpg');
  });

  it('displays iframe for PDF documents', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    // Switch to Tax Certificate tab (PDF)
    const taxTab = screen.getByRole('tab', { name: /Tax Certificate/i });
    fireEvent.click(taxTab);

    const iframe = screen.getByTitle('Tax Certificate');
    expect(iframe).toBeInTheDocument();
    expect(iframe).toHaveAttribute('src', 'https://example.com/tax.pdf');
  });

  it('handles zoom in and zoom out for images', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    // Initial zoom should be 100%
    expect(screen.getByText('100%')).toBeInTheDocument();

    // Zoom in - find button by its icon
    const zoomInIcon = screen.getByTestId('ZoomInIcon');
    const zoomInButton = zoomInIcon.closest('button');
    if (zoomInButton) {
      fireEvent.click(zoomInButton);
      expect(screen.getByText('125%')).toBeInTheDocument();
    }
  });

  it('calls onClose when close button is clicked', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    const closeButtons = screen.getAllByRole('button', { name: /close/i });
    fireEvent.click(closeButtons[0]);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('handles nested seller documents', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithNestedDocuments}
      />
    );

    expect(screen.getByRole('tab', { name: /Business License/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Tax Certificate/i })).toBeInTheDocument();
  });

  it('handles array of documents', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithArrayDocuments}
      />
    );

    expect(screen.getByRole('tab', { name: /Document 1/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Document 2/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Document 3/i })).toBeInTheDocument();
  });

  it('displays loading spinner while image is loading', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    // CircularProgress should be visible initially
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('displays error message when image fails to load', async () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    const image = screen.getByAltText('Business License');
    
    // Simulate image load error
    fireEvent.error(image);

    await waitFor(() => {
      expect(screen.getByText(/Failed to load image/i)).toBeInTheDocument();
    });
  });

  it('resets zoom when switching tabs', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    // Zoom in on first tab
    const zoomInIcon = screen.getByTestId('ZoomInIcon');
    const zoomInButton = zoomInIcon.closest('button');
    if (zoomInButton) {
      fireEvent.click(zoomInButton);
      expect(screen.getByText('125%')).toBeInTheDocument();
    }

    // Switch to another tab
    const idTab = screen.getByRole('tab', { name: /ID Document/i });
    fireEvent.click(idTab);

    // Zoom should reset to 100%
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('disables zoom out button at minimum zoom', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    const zoomOutIcon = screen.getByTestId('ZoomOutIcon');
    const zoomOutButton = zoomOutIcon.closest('button');
    
    // At 100% zoom, zoom out should work
    if (zoomOutButton) {
      expect(zoomOutButton).not.toBeDisabled();
      
      // Zoom out twice to reach 50% (minimum)
      fireEvent.click(zoomOutButton);
      fireEvent.click(zoomOutButton);
      
      // Now it should be disabled
      expect(zoomOutButton).toBeDisabled();
    }
  });

  it('disables zoom in button at maximum zoom', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    const zoomInIcon = screen.getByTestId('ZoomInIcon');
    const zoomInButton = zoomInIcon.closest('button');
    
    if (zoomInButton) {
      // Zoom in 4 times to reach 200% (maximum)
      fireEvent.click(zoomInButton);
      fireEvent.click(zoomInButton);
      fireEvent.click(zoomInButton);
      fireEvent.click(zoomInButton);
      
      // Now it should be disabled
      expect(zoomInButton).toBeDisabled();
    }
  });

  it('does not show zoom controls for PDF documents', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    // Switch to Tax Certificate tab (PDF)
    const taxTab = screen.getByRole('tab', { name: /Tax Certificate/i });
    fireEvent.click(taxTab);

    // Zoom controls should not be present
    expect(screen.queryByText(/100%/)).not.toBeInTheDocument();
  });

  it('displays file type in toolbar', () => {
    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={mockSellerWithDocuments}
      />
    );

    expect(screen.getByText(/Business License \(IMAGE\)/i)).toBeInTheDocument();
  });

  it('handles unknown file types', () => {
    const sellerWithUnknownType = {
      id: 5,
      businessName: 'Unknown Type Business',
      businessLicense: 'https://example.com/document.xyz'
    };

    render(
      <DocumentViewerModal
        open={true}
        onClose={mockOnClose}
        seller={sellerWithUnknownType}
      />
    );

    expect(screen.getByText(/Preview not available for this file type/i)).toBeInTheDocument();
  });
});
