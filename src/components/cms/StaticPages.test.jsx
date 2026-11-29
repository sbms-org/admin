import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import StaticPages from './StaticPages';
import { cmsService } from '../../services/cms';

// Mock the CMS service
vi.mock('../../services/cms', () => ({
  cmsService: {
    getPages: vi.fn()
  }
}));

// Mock formatters
vi.mock('../../utils/formatters', () => ({
  formatDateTime: vi.fn((date) => new Date(date).toLocaleString())
}));

// Mock PageEditor component
vi.mock('./PageEditor', () => ({
  default: ({ page, onSave }) => (
    <div data-testid="page-editor">
      {page ? (
        <>
          <div>Editing: {page.title}</div>
          <button onClick={onSave}>Save Page</button>
        </>
      ) : (
        <div>No page selected</div>
      )}
    </div>
  )
}));

describe('StaticPages Component', () => {
  const mockPages = [
    {
      id: 1,
      title: 'About Us',
      updatedAt: '2024-01-15T10:30:00Z'
    },
    {
      id: 2,
      title: 'Terms of Service',
      updatedAt: '2024-01-20T14:45:00Z'
    },
    {
      id: 3,
      title: 'Privacy Policy',
      updatedAt: '2024-01-25T09:15:00Z'
    },
    {
      id: 4,
      title: 'Contact Us',
      updatedAt: '2024-01-30T16:20:00Z'
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render loading state initially', () => {
    cmsService.getPages.mockReturnValue(new Promise(() => {}));
    render(<StaticPages />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('should display pages list after loading', async () => {
    cmsService.getPages.mockResolvedValue({ data: mockPages });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      expect(screen.getByText('About Us')).toBeInTheDocument();
      expect(screen.getByText('Terms of Service')).toBeInTheDocument();
      expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
      expect(screen.getByText('Contact Us')).toBeInTheDocument();
    });
  });

  it('should display last updated date for each page', async () => {
    cmsService.getPages.mockResolvedValue({ data: mockPages });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      const lastUpdatedTexts = screen.getAllByText(/Last updated:/);
      expect(lastUpdatedTexts).toHaveLength(4);
    });
  });

  it('should handle empty pages list', async () => {
    cmsService.getPages.mockResolvedValue({ data: [] });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      expect(screen.getByText(/No static pages found/)).toBeInTheDocument();
    });
  });

  it('should display error message on fetch failure', async () => {
    const errorMessage = 'Failed to load pages';
    cmsService.getPages.mockRejectedValue({
      response: { data: { message: errorMessage } }
    });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('should auto-select first page when pages are loaded', async () => {
    cmsService.getPages.mockResolvedValue({ data: mockPages });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      const firstPageButton = screen.getByRole('button', { name: /About Us/ });
      expect(firstPageButton).toHaveClass('Mui-selected');
    });
  });

  it('should handle pages without updatedAt field', async () => {
    const pagesWithoutDate = [
      { id: 1, title: 'Test Page', updatedAt: null }
    ];
    cmsService.getPages.mockResolvedValue({ data: pagesWithoutDate });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      expect(screen.getByText('Not yet updated')).toBeInTheDocument();
    });
  });

  it('should render component title and description', async () => {
    cmsService.getPages.mockResolvedValue({ data: mockPages });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      expect(screen.getByText('Static Pages')).toBeInTheDocument();
      expect(screen.getByText(/Manage static content pages/)).toBeInTheDocument();
    });
  });

  it('should render PageEditor component', async () => {
    cmsService.getPages.mockResolvedValue({ data: mockPages });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      expect(screen.getByTestId('page-editor')).toBeInTheDocument();
    });
  });

  it('should pass selected page to PageEditor', async () => {
    cmsService.getPages.mockResolvedValue({ data: mockPages });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      expect(screen.getByText('Editing: About Us')).toBeInTheDocument();
    });
  });

  it('should update PageEditor when different page is selected', async () => {
    const user = userEvent.setup();
    cmsService.getPages.mockResolvedValue({ data: mockPages });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      expect(screen.getByText('Editing: About Us')).toBeInTheDocument();
    });

    const termsButton = screen.getByRole('button', { name: /Terms of Service/ });
    await user.click(termsButton);
    
    await waitFor(() => {
      expect(screen.getByText('Editing: Terms of Service')).toBeInTheDocument();
    });
  });

  it('should refresh pages list when PageEditor saves', async () => {
    const user = userEvent.setup();
    cmsService.getPages.mockResolvedValue({ data: mockPages });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      expect(screen.getByTestId('page-editor')).toBeInTheDocument();
    });

    // Clear previous calls
    cmsService.getPages.mockClear();
    cmsService.getPages.mockResolvedValue({ data: mockPages });

    const saveButton = screen.getByRole('button', { name: /save page/i });
    await user.click(saveButton);
    
    await waitFor(() => {
      expect(cmsService.getPages).toHaveBeenCalled();
    });
  });

  it('should display pages in a grid layout', async () => {
    cmsService.getPages.mockResolvedValue({ data: mockPages });
    
    render(<StaticPages />);
    
    await waitFor(() => {
      const container = screen.getByText('Static Pages').closest('.MuiGrid-root');
      expect(container).toBeInTheDocument();
    });
  });
});
