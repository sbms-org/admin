import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Categories from './Categories';
import categoryReducer from '../../store/categorySlice';
import * as categoryService from '../../services/categories';

// Mock toast utilities
vi.mock('../../utils/toast', () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

// Mock category service
vi.mock('../../services/categories', () => ({
  categoryService: {
    getCategories: vi.fn(),
    createCategory: vi.fn(),
    updateCategory: vi.fn(),
    deleteCategory: vi.fn(),
    reorderCategories: vi.fn()
  }
}));

describe('Categories - Edit Functionality', () => {
  const mockCategories = [
    {
      id: 1,
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic items',
      status: 'active',
      children: []
    },
    {
      id: 2,
      name: 'Clothing',
      slug: 'clothing',
      description: 'Clothing items',
      status: 'active',
      children: []
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    categoryService.categoryService.getCategories.mockResolvedValue({
      data: { categories: mockCategories }
    });
  });

  const renderCategories = (preloadedState = {}) => {
    const store = configureStore({
      reducer: {
        categories: categoryReducer
      },
      preloadedState: {
        categories: {
          categories: mockCategories,
          selectedCategory: null,
          loading: false,
          error: null,
          ...preloadedState.categories
        }
      }
    });

    return {
      ...render(
        <Provider store={store}>
          <BrowserRouter>
            <Categories />
          </BrowserRouter>
        </Provider>
      ),
      store
    };
  };

  it('should load category data into form when edit is clicked', async () => {
    const { store } = renderCategories();

    // Wait for component to mount
    await waitFor(() => {
      expect(screen.getByText('Category Management')).toBeInTheDocument();
    });

    // Simulate clicking edit on a category (this would normally come from CategoryTree)
    // We'll dispatch the action directly to simulate the edit click
    const categoryToEdit = mockCategories[0];
    store.dispatch({ type: 'categories/setSelectedCategory', payload: categoryToEdit });

    // Wait for form to update
    await waitFor(() => {
      const nameInput = screen.getByLabelText(/Name/i);
      expect(nameInput).toHaveValue('Electronics');
    });

    // Verify all fields are populated
    expect(screen.getByLabelText(/Slug/i)).toHaveValue('electronics');
    expect(screen.getByLabelText(/Description/i)).toHaveValue('Electronic items');
    expect(screen.getByText('Edit Category')).toBeInTheDocument();
  });

  it('should call updateCategory API when saving an edited category', async () => {
    categoryService.categoryService.updateCategory.mockResolvedValue({
      data: { category: { id: 1, name: 'Updated Electronics' } }
    });

    const { store } = renderCategories({
      categories: {
        categories: mockCategories,
        selectedCategory: mockCategories[0],
        loading: false,
        error: null
      }
    });

    await waitFor(() => {
      expect(screen.getByText('Edit Category')).toBeInTheDocument();
    });

    // Update the name field
    const nameInput = screen.getByLabelText(/Name/i);
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, 'Updated Electronics');

    // Submit the form
    const updateButton = screen.getByRole('button', { name: /Update/i });
    fireEvent.click(updateButton);

    // Verify updateCategory was called
    await waitFor(() => {
      expect(categoryService.categoryService.updateCategory).toHaveBeenCalledWith(
        1,
        expect.any(FormData)
      );
    });
  });

  it('should refresh category tree after successful update', async () => {
    categoryService.categoryService.updateCategory.mockResolvedValue({
      data: { category: { id: 1, name: 'Updated Electronics' } }
    });

    const updatedCategories = [
      {
        id: 1,
        name: 'Updated Electronics',
        slug: 'updated-electronics',
        description: 'Updated description',
        status: 'active',
        children: []
      },
      ...mockCategories.slice(1)
    ];

    categoryService.categoryService.getCategories
      .mockResolvedValueOnce({ data: { categories: mockCategories } })
      .mockResolvedValueOnce({ data: { categories: updatedCategories } });

    const { store } = renderCategories({
      categories: {
        categories: mockCategories,
        selectedCategory: mockCategories[0],
        loading: false,
        error: null
      }
    });

    await waitFor(() => {
      expect(screen.getByText('Edit Category')).toBeInTheDocument();
    });

    // Submit the form
    const updateButton = screen.getByRole('button', { name: /Update/i });
    fireEvent.click(updateButton);

    // Verify fetchCategories was called to refresh
    await waitFor(() => {
      expect(categoryService.categoryService.getCategories).toHaveBeenCalledTimes(2);
    });
  });

  it('should clear selected category after successful update', async () => {
    categoryService.categoryService.updateCategory.mockResolvedValue({
      data: { category: { id: 1, name: 'Updated Electronics' } }
    });

    const { store } = renderCategories({
      categories: {
        categories: mockCategories,
        selectedCategory: mockCategories[0],
        loading: false,
        error: null
      }
    });

    await waitFor(() => {
      expect(screen.getByText('Edit Category')).toBeInTheDocument();
    });

    // Submit the form
    const updateButton = screen.getByRole('button', { name: /Update/i });
    fireEvent.click(updateButton);

    // Wait for the update to complete
    await waitFor(() => {
      expect(categoryService.categoryService.updateCategory).toHaveBeenCalled();
    });

    // Verify selected category is cleared
    await waitFor(() => {
      const state = store.getState();
      expect(state.categories.selectedCategory).toBeNull();
    });
  });

  it('should show success toast after successful update', async () => {
    const { showToast } = await import('../../utils/toast');
    
    categoryService.categoryService.updateCategory.mockResolvedValue({
      data: { category: { id: 1, name: 'Updated Electronics' } }
    });

    renderCategories({
      categories: {
        categories: mockCategories,
        selectedCategory: mockCategories[0],
        loading: false,
        error: null
      }
    });

    await waitFor(() => {
      expect(screen.getByText('Edit Category')).toBeInTheDocument();
    });

    // Submit the form
    const updateButton = screen.getByRole('button', { name: /Update/i });
    fireEvent.click(updateButton);

    // Verify success toast was shown
    await waitFor(() => {
      expect(showToast.success).toHaveBeenCalledWith('Category updated successfully');
    });
  });

  it('should show error toast when update fails', async () => {
    const { showToast } = await import('../../utils/toast');
    
    categoryService.categoryService.updateCategory.mockRejectedValue({
      response: { data: { message: 'Update failed' } }
    });

    renderCategories({
      categories: {
        categories: mockCategories,
        selectedCategory: mockCategories[0],
        loading: false,
        error: null
      }
    });

    await waitFor(() => {
      expect(screen.getByText('Edit Category')).toBeInTheDocument();
    });

    // Submit the form
    const updateButton = screen.getByRole('button', { name: /Update/i });
    fireEvent.click(updateButton);

    // Verify error toast was shown
    await waitFor(() => {
      expect(showToast.error).toHaveBeenCalled();
    });
  });

  it('should distinguish between create and update operations', async () => {
    categoryService.categoryService.createCategory.mockResolvedValue({
      data: { category: { id: 3, name: 'New Category' } }
    });

    categoryService.categoryService.updateCategory.mockResolvedValue({
      data: { category: { id: 1, name: 'Updated Electronics' } }
    });

    // Test create operation
    const { store: createStore } = renderCategories({
      categories: {
        categories: mockCategories,
        selectedCategory: {},
        loading: false,
        error: null
      }
    });

    await waitFor(() => {
      expect(screen.getByText('Add Category')).toBeInTheDocument();
    });

    const nameInput = screen.getByLabelText(/Name/i);
    await userEvent.type(nameInput, 'New Category');

    const createButton = screen.getByRole('button', { name: /Create/i });
    fireEvent.click(createButton);

    await waitFor(() => {
      expect(categoryService.categoryService.createCategory).toHaveBeenCalled();
      expect(categoryService.categoryService.updateCategory).not.toHaveBeenCalled();
    });

    // Clear mocks
    vi.clearAllMocks();

    // Test update operation
    const { store: updateStore } = renderCategories({
      categories: {
        categories: mockCategories,
        selectedCategory: mockCategories[0],
        loading: false,
        error: null
      }
    });

    await waitFor(() => {
      expect(screen.getByText('Edit Category')).toBeInTheDocument();
    });

    const updateButton = screen.getByRole('button', { name: /Update/i });
    fireEvent.click(updateButton);

    await waitFor(() => {
      expect(categoryService.categoryService.updateCategory).toHaveBeenCalled();
      expect(categoryService.categoryService.createCategory).not.toHaveBeenCalled();
    });
  });

  it('should handle image updates when editing category', async () => {
    categoryService.categoryService.updateCategory.mockResolvedValue({
      data: { category: { id: 1, name: 'Electronics' } }
    });

    renderCategories({
      categories: {
        categories: mockCategories,
        selectedCategory: {
          ...mockCategories[0],
          image: 'http://example.com/old-image.jpg'
        },
        loading: false,
        error: null
      }
    });

    await waitFor(() => {
      expect(screen.getByText('Edit Category')).toBeInTheDocument();
    });

    // Verify old image is shown
    expect(screen.getByAltText('Category preview')).toBeInTheDocument();

    // Upload new image
    const file = new File(['new image'], 'new-image.png', { type: 'image/png' });
    const uploadButton = screen.getByText('Upload Image');
    const input = uploadButton.parentElement.querySelector('input[type="file"]');
    
    Object.defineProperty(input, 'files', {
      value: [file],
      writable: false
    });

    fireEvent.change(input);

    // Submit form
    const updateButton = screen.getByRole('button', { name: /Update/i });
    fireEvent.click(updateButton);

    // Verify updateCategory was called with FormData containing the new image
    await waitFor(() => {
      expect(categoryService.categoryService.updateCategory).toHaveBeenCalledWith(
        1,
        expect.any(FormData)
      );
    });
  });
});
