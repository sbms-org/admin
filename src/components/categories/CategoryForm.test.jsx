import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { vi } from 'vitest';
import CategoryForm from './CategoryForm';
import categoryReducer from '../../store/categorySlice';

// Mock categories data
const mockCategories = [
  {
    id: 1,
    name: 'Electronics',
    slug: 'electronics',
    description: 'Electronic items',
    status: 'active',
    children: [
      {
        id: 2,
        name: 'Phones',
        slug: 'phones',
        description: 'Mobile phones',
        status: 'active',
        parentId: 1,
        children: []
      }
    ]
  },
  {
    id: 3,
    name: 'Clothing',
    slug: 'clothing',
    description: 'Clothing items',
    status: 'active',
    children: []
  }
];

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      categories: categoryReducer
    },
    preloadedState: {
      categories: {
        categories: mockCategories,
        loading: false,
        error: null,
        selectedCategory: null,
        ...initialState
      }
    }
  });
};

const renderWithStore = (component, store) => {
  return render(
    <Provider store={store}>
      {component}
    </Provider>
  );
};

describe('CategoryForm', () => {
  let mockOnSave;
  let mockOnCancel;

  beforeEach(() => {
    mockOnSave = vi.fn();
    mockOnCancel = vi.fn();
  });

  describe('Initial State', () => {
    it('should show placeholder message when no category is selected', () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={null} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      expect(screen.getByText(/Select a category to edit/i)).toBeInTheDocument();
    });

    it('should show "Add Category" title for new category', () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      expect(screen.getByText('Add Category')).toBeInTheDocument();
    });

    it('should show "Edit Category" title when editing', () => {
      const store = createMockStore();
      const category = { id: 1, name: 'Test', slug: 'test', status: 'active' };
      renderWithStore(
        <CategoryForm category={category} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      expect(screen.getByText('Edit Category')).toBeInTheDocument();
    });
  });

  describe('Form Fields', () => {
    it('should render all required form fields', () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      expect(screen.getByLabelText(/Name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Slug/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Description/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Parent Category/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Status/i)).toBeInTheDocument();
    });

    it('should populate form fields when editing a category', () => {
      const store = createMockStore();
      const category = {
        id: 1,
        name: 'Electronics',
        slug: 'electronics',
        description: 'Electronic items',
        parentId: null,
        status: 'active'
      };

      renderWithStore(
        <CategoryForm category={category} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      expect(screen.getByLabelText(/Name/i)).toHaveValue('Electronics');
      expect(screen.getByLabelText(/Slug/i)).toHaveValue('electronics');
      expect(screen.getByLabelText(/Description/i)).toHaveValue('Electronic items');
    });
  });

  describe('Slug Auto-generation', () => {
    it('should auto-generate slug from name', async () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const nameInput = screen.getByLabelText(/Name/i);
      fireEvent.change(nameInput, { target: { value: 'Test Category' } });

      await waitFor(() => {
        expect(screen.getByLabelText(/Slug/i)).toHaveValue('test-category');
      });
    });

    it('should handle special characters in slug generation', async () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const nameInput = screen.getByLabelText(/Name/i);
      fireEvent.change(nameInput, { target: { value: 'Test & Category!' } });

      await waitFor(() => {
        expect(screen.getByLabelText(/Slug/i)).toHaveValue('test-category');
      });
    });

    it('should handle multiple spaces in slug generation', async () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const nameInput = screen.getByLabelText(/Name/i);
      fireEvent.change(nameInput, { target: { value: 'Test   Multiple   Spaces' } });

      await waitFor(() => {
        expect(screen.getByLabelText(/Slug/i)).toHaveValue('test-multiple-spaces');
      });
    });

    it('should allow manual slug editing', async () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const slugInput = screen.getByLabelText(/Slug/i);
      fireEvent.change(slugInput, { target: { value: 'custom-slug' } });

      await waitFor(() => {
        expect(screen.getByLabelText(/Slug/i)).toHaveValue('custom-slug');
      });
    });
  });

  describe('Parent Category Selection', () => {
    it('should show parent category options', () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const parentSelect = screen.getByLabelText(/Parent Category/i);
      fireEvent.mouseDown(parentSelect);

      expect(screen.getByText('Electronics')).toBeInTheDocument();
      expect(screen.getByText('Clothing')).toBeInTheDocument();
    });

    it('should exclude current category from parent options when editing', () => {
      const store = createMockStore();
      const category = {
        id: 1,
        name: 'Electronics',
        slug: 'electronics',
        status: 'active'
      };

      renderWithStore(
        <CategoryForm category={category} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const parentSelect = screen.getByLabelText(/Parent Category/i);
      fireEvent.mouseDown(parentSelect);

      // Electronics should not be in the list since it's the current category
      const electronicsOptions = screen.queryAllByText('Electronics');
      expect(electronicsOptions.length).toBe(0);
    });
  });

  describe('Image Upload', () => {
    it('should show upload button initially', () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      expect(screen.getByText('Upload Image')).toBeInTheDocument();
    });

    it('should show image preview after upload', async () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const file = new File(['dummy content'], 'test.png', { type: 'image/png' });
      const input = screen.getByLabelText(/Upload Image/i).querySelector('input[type="file"]');

      Object.defineProperty(input, 'files', {
        value: [file]
      });

      fireEvent.change(input);

      await waitFor(() => {
        expect(screen.getByAltText('Category preview')).toBeInTheDocument();
      });
    });

    it('should remove image when close button is clicked', async () => {
      const store = createMockStore();
      const category = {
        id: 1,
        name: 'Test',
        slug: 'test',
        status: 'active',
        image: 'http://example.com/image.jpg'
      };

      renderWithStore(
        <CategoryForm category={category} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const removeButton = screen.getAllByRole('button').find(btn => 
        btn.querySelector('svg')?.getAttribute('data-testid') === 'CloseIcon'
      );

      if (removeButton) {
        fireEvent.click(removeButton);
      }

      await waitFor(() => {
        expect(screen.queryByAltText('Category preview')).not.toBeInTheDocument();
      });
    });
  });

  describe('Form Validation', () => {
    it('should show error when name is empty', async () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const submitButton = screen.getByRole('button', { name: /Create/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Name is required/i)).toBeInTheDocument();
      });
    });

    it('should show error when slug is empty', async () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const nameInput = screen.getByLabelText(/Name/i);
      fireEvent.change(nameInput, { target: { value: 'Test' } });

      const slugInput = screen.getByLabelText(/Slug/i);
      fireEvent.change(slugInput, { target: { value: '' } });

      const submitButton = screen.getByRole('button', { name: /Create/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/Slug is required/i)).toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    it('should call onSave with form data when submitted', async () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      fireEvent.change(screen.getByLabelText(/Name/i), { target: { value: 'New Category' } });
      fireEvent.change(screen.getByLabelText(/Description/i), { target: { value: 'Test description' } });

      const submitButton = screen.getByRole('button', { name: /Create/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'New Category',
            slug: 'new-category',
            description: 'Test description',
            status: 'active',
            parentId: null
          })
        );
      });
    });

    it('should reset form after successful submission', async () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      fireEvent.change(screen.getByLabelText(/Name/i), { target: { value: 'New Category' } });
      
      const submitButton = screen.getByRole('button', { name: /Create/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalled();
      });

      // Form should be reset
      expect(screen.getByLabelText(/Name/i)).toHaveValue('');
    });
  });

  describe('Cancel Action', () => {
    it('should call onCancel when cancel button is clicked', () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const cancelButton = screen.getByRole('button', { name: /Cancel/i });
      fireEvent.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalled();
    });

    it('should call onCancel when close icon is clicked', () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const closeButtons = screen.getAllByRole('button');
      const closeButton = closeButtons.find(btn => 
        btn.querySelector('svg')?.getAttribute('data-testid') === 'CloseIcon'
      );

      if (closeButton) {
        fireEvent.click(closeButton);
        expect(mockOnCancel).toHaveBeenCalled();
      }
    });
  });

  describe('Status Selection', () => {
    it('should default to active status', () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const statusSelect = screen.getByLabelText(/Status/i);
      expect(statusSelect).toHaveTextContent('Active');
    });

    it('should allow changing status', async () => {
      const store = createMockStore();
      renderWithStore(
        <CategoryForm category={{}} onSave={mockOnSave} onCancel={mockOnCancel} />,
        store
      );

      const statusSelect = screen.getByLabelText(/Status/i);
      fireEvent.mouseDown(statusSelect);

      const inactiveOption = screen.getByText('Inactive');
      fireEvent.click(inactiveOption);

      await waitFor(() => {
        expect(statusSelect).toHaveTextContent('Inactive');
      });
    });
  });
});
