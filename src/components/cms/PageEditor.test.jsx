import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PageEditor from './PageEditor';
import { cmsService } from '../../services/cms';
import toast from 'react-hot-toast';

// Mock dependencies
vi.mock('../../services/cms');
vi.mock('react-hot-toast');

// Mock ReactQuill
vi.mock('react-quill', () => ({
  default: ({ value, onChange, placeholder }) => (
    <div data-testid="react-quill">
      <textarea
        data-testid="quill-editor"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  )
}));

describe('PageEditor', () => {
  const mockPage = {
    id: 1,
    title: 'About Us',
    content: '<p>This is the about us page content</p>',
    metaTitle: 'About Us - ServiceBook',
    metaDescription: 'Learn more about ServiceBook and our mission',
    isPublished: true,
    updatedAt: '2024-01-15T10:00:00Z'
  };

  const mockOnSave = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Initial Rendering', () => {
    it('should render empty state when no page is selected', () => {
      render(<PageEditor page={null} onSave={mockOnSave} />);
      
      expect(screen.getByText(/select a page from the list to start editing/i)).toBeInTheDocument();
    });

    it('should render page editor with page data', () => {
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      expect(screen.getByText('Edit Page')).toBeInTheDocument();
      expect(screen.getByLabelText(/page title/i)).toHaveValue('About Us');
      expect(screen.getByTestId('quill-editor')).toHaveValue('<p>This is the about us page content</p>');
      expect(screen.getByLabelText(/meta title/i)).toHaveValue('About Us - ServiceBook');
      expect(screen.getByLabelText(/meta description/i)).toHaveValue('Learn more about ServiceBook and our mission');
    });

    it('should show published status correctly', () => {
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const publishSwitch = screen.getByRole('checkbox');
      expect(publishSwitch).toBeChecked();
      expect(screen.getByText('Published')).toBeInTheDocument();
      expect(screen.getByText(/this page is visible to the public/i)).toBeInTheDocument();
    });

    it('should show unpublished status correctly', () => {
      const unpublishedPage = { ...mockPage, isPublished: false };
      render(<PageEditor page={unpublishedPage} onSave={mockOnSave} />);
      
      const publishSwitch = screen.getByRole('checkbox');
      expect(publishSwitch).not.toBeChecked();
      expect(screen.getByText('Unpublished')).toBeInTheDocument();
      expect(screen.getByText(/this page is hidden from the public/i)).toBeInTheDocument();
    });
  });

  describe('Form Interactions', () => {
    it('should update title field', async () => {
      const user = userEvent.setup();
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const titleInput = screen.getByLabelText(/page title/i);
      await user.clear(titleInput);
      await user.type(titleInput, 'New Title');
      
      expect(titleInput).toHaveValue('New Title');
    });

    it('should update content field', async () => {
      const user = userEvent.setup();
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const contentEditor = screen.getByTestId('quill-editor');
      await user.clear(contentEditor);
      await user.type(contentEditor, '<p>New content</p>');
      
      expect(contentEditor).toHaveValue('<p>New content</p>');
    });

    it('should update meta title field', async () => {
      const user = userEvent.setup();
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const metaTitleInput = screen.getByLabelText(/meta title/i);
      await user.clear(metaTitleInput);
      await user.type(metaTitleInput, 'New Meta Title');
      
      expect(metaTitleInput).toHaveValue('New Meta Title');
    });

    it('should update meta description field', async () => {
      const user = userEvent.setup();
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const metaDescInput = screen.getByLabelText(/meta description/i);
      await user.clear(metaDescInput);
      await user.type(metaDescInput, 'New meta description');
      
      expect(metaDescInput).toHaveValue('New meta description');
    });

    it('should toggle publish status', async () => {
      const user = userEvent.setup();
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const publishSwitch = screen.getByRole('checkbox');
      expect(publishSwitch).toBeChecked();
      
      await user.click(publishSwitch);
      expect(publishSwitch).not.toBeChecked();
      expect(screen.getByText('Unpublished')).toBeInTheDocument();
    });
  });

  describe('Form Validation', () => {
    it('should show error when title is empty', async () => {
      const user = userEvent.setup();
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const titleInput = screen.getByLabelText(/page title/i);
      await user.clear(titleInput);
      
      const saveButton = screen.getByRole('button', { name: /save changes/i });
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(screen.getByText('Title is required')).toBeInTheDocument();
      });
      expect(toast.error).toHaveBeenCalledWith('Please fix the errors before saving');
    });

    it('should show error when content is empty', async () => {
      const user = userEvent.setup();
      const emptyContentPage = { ...mockPage, content: '' };
      render(<PageEditor page={emptyContentPage} onSave={mockOnSave} />);
      
      const saveButton = screen.getByRole('button', { name: /save changes/i });
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(screen.getByText('Content is required')).toBeInTheDocument();
      });
    });

    it('should show error when meta title exceeds 60 characters', async () => {
      const user = userEvent.setup();
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const metaTitleInput = screen.getByLabelText(/meta title/i);
      const longTitle = 'a'.repeat(61);
      await user.clear(metaTitleInput);
      await user.type(metaTitleInput, longTitle);
      
      const saveButton = screen.getByRole('button', { name: /save changes/i });
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(screen.getByText('Meta title should be 60 characters or less')).toBeInTheDocument();
      });
    });

    it('should show error when meta description exceeds 160 characters', async () => {
      const user = userEvent.setup();
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const metaDescInput = screen.getByLabelText(/meta description/i);
      const longDesc = 'a'.repeat(161);
      await user.clear(metaDescInput);
      await user.type(metaDescInput, longDesc);
      
      const saveButton = screen.getByRole('button', { name: /save changes/i });
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(screen.getByText('Meta description should be 160 characters or less')).toBeInTheDocument();
      });
    });

    it('should show character count for meta title', () => {
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      // Check for the character count in helper text
      const metaTitleInput = screen.getByLabelText(/meta title/i);
      const helperText = metaTitleInput.closest('.MuiFormControl-root').querySelector('.MuiFormHelperText-root');
      expect(helperText).toHaveTextContent('23/60 characters (recommended)');
    });

    it('should show character count for meta description', () => {
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      // Check for the character count in helper text
      const metaDescInput = screen.getByLabelText(/meta description/i);
      const helperText = metaDescInput.closest('.MuiFormControl-root').querySelector('.MuiFormHelperText-root');
      expect(helperText).toHaveTextContent('44/160 characters (recommended)');
    });
  });

  describe('Save Functionality', () => {
    it('should save page successfully', async () => {
      const user = userEvent.setup();
      cmsService.updatePage.mockResolvedValue({ success: true });
      
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const saveButton = screen.getByRole('button', { name: /save changes/i });
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(cmsService.updatePage).toHaveBeenCalledWith(1, {
          title: 'About Us',
          content: '<p>This is the about us page content</p>',
          metaTitle: 'About Us - ServiceBook',
          metaDescription: 'Learn more about ServiceBook and our mission',
          isPublished: true
        });
      });
      
      expect(toast.success).toHaveBeenCalledWith('Page saved successfully');
      expect(mockOnSave).toHaveBeenCalled();
    });

    it('should show loading state while saving', async () => {
      const user = userEvent.setup();
      let resolvePromise;
      cmsService.updatePage.mockImplementation(() => new Promise(resolve => {
        resolvePromise = resolve;
      }));
      
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const saveButton = screen.getByRole('button', { name: /save changes/i });
      await user.click(saveButton);
      
      // Check for loading state immediately
      await waitFor(() => {
        expect(saveButton).toBeDisabled();
      });
      
      // Resolve the promise
      resolvePromise({ success: true });
    });

    it('should handle save error', async () => {
      const user = userEvent.setup();
      const errorMessage = 'Failed to update page';
      cmsService.updatePage.mockRejectedValue({
        response: { data: { message: errorMessage } }
      });
      
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const saveButton = screen.getByRole('button', { name: /save changes/i });
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(toast.error).toHaveBeenCalledWith(errorMessage);
      });
      expect(mockOnSave).not.toHaveBeenCalled();
    });

    it('should not save when no page is selected', async () => {
      const user = userEvent.setup();
      const { rerender } = render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      // Change to no page
      rerender(<PageEditor page={null} onSave={mockOnSave} />);
      
      // Try to save (button won't be visible, but test the logic)
      expect(screen.queryByRole('button', { name: /save changes/i })).not.toBeInTheDocument();
    });
  });

  describe('Preview Functionality', () => {
    it('should open preview dialog', async () => {
      const user = userEvent.setup();
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const previewButton = screen.getByRole('button', { name: /preview/i });
      await user.click(previewButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('Preview: About Us')).toBeInTheDocument();
      });
    });

    it('should display content in preview dialog', async () => {
      const user = userEvent.setup();
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const previewButton = screen.getByRole('button', { name: /preview/i });
      await user.click(previewButton);
      
      await waitFor(() => {
        const dialog = screen.getByRole('dialog');
        expect(within(dialog).getByText('About Us')).toBeInTheDocument();
      });
    });

    it('should close preview dialog', async () => {
      const user = userEvent.setup();
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const previewButton = screen.getByRole('button', { name: /preview/i });
      await user.click(previewButton);
      
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
      
      const closeButtons = screen.getAllByRole('button', { name: /close/i });
      await user.click(closeButtons[0]);
      
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('should disable preview button when content is empty', () => {
      const emptyPage = { ...mockPage, content: '' };
      render(<PageEditor page={emptyPage} onSave={mockOnSave} />);
      
      const previewButton = screen.getByRole('button', { name: /preview/i });
      expect(previewButton).toBeDisabled();
    });

    it('should disable preview button when content is just empty paragraph', () => {
      const emptyPage = { ...mockPage, content: '<p><br></p>' };
      render(<PageEditor page={emptyPage} onSave={mockOnSave} />);
      
      const previewButton = screen.getByRole('button', { name: /preview/i });
      expect(previewButton).toBeDisabled();
    });
  });

  describe('Page Data Updates', () => {
    it('should update form when page prop changes', () => {
      const { rerender } = render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      expect(screen.getByLabelText(/page title/i)).toHaveValue('About Us');
      
      const newPage = {
        ...mockPage,
        id: 2,
        title: 'Privacy Policy',
        content: '<p>Privacy policy content</p>'
      };
      
      rerender(<PageEditor page={newPage} onSave={mockOnSave} />);
      
      expect(screen.getByLabelText(/page title/i)).toHaveValue('Privacy Policy');
      expect(screen.getByTestId('quill-editor')).toHaveValue('<p>Privacy policy content</p>');
    });

    it('should clear errors when page changes', async () => {
      const user = userEvent.setup();
      const { rerender } = render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      // Create an error
      const titleInput = screen.getByLabelText(/page title/i);
      await user.clear(titleInput);
      
      const saveButton = screen.getByRole('button', { name: /save changes/i });
      await user.click(saveButton);
      
      await waitFor(() => {
        const formControl = titleInput.closest('.MuiFormControl-root');
        const helperText = formControl.querySelector('.MuiFormHelperText-root');
        expect(helperText).toHaveTextContent('Title is required');
      });
      
      // Change page
      const newPage = { ...mockPage, id: 2, title: 'New Page' };
      rerender(<PageEditor page={newPage} onSave={mockOnSave} />);
      
      // Error should be cleared
      const newTitleInput = screen.getByLabelText(/page title/i);
      const formControl = newTitleInput.closest('.MuiFormControl-root');
      const helperText = formControl.querySelector('.MuiFormHelperText-root');
      expect(helperText).not.toHaveTextContent('Title is required');
    });
  });

  describe('SEO Section', () => {
    it('should render SEO settings section', () => {
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      expect(screen.getByText('SEO Settings')).toBeInTheDocument();
      expect(screen.getByText(/optimize your page for search engines/i)).toBeInTheDocument();
    });

    it('should allow optional SEO fields', async () => {
      const user = userEvent.setup();
      const pageWithoutSEO = {
        ...mockPage,
        metaTitle: '',
        metaDescription: ''
      };
      
      cmsService.updatePage.mockResolvedValue({ success: true });
      render(<PageEditor page={pageWithoutSEO} onSave={mockOnSave} />);
      
      const saveButton = screen.getByRole('button', { name: /save changes/i });
      await user.click(saveButton);
      
      await waitFor(() => {
        expect(cmsService.updatePage).toHaveBeenCalled();
        expect(toast.success).toHaveBeenCalled();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper labels for form fields', () => {
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      expect(screen.getByLabelText(/page title/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/meta title/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/meta description/i)).toBeInTheDocument();
    });

    it('should mark required fields', () => {
      render(<PageEditor page={mockPage} onSave={mockOnSave} />);
      
      const titleInput = screen.getByLabelText(/page title/i);
      expect(titleInput).toHaveAttribute('required');
    });
  });
});
