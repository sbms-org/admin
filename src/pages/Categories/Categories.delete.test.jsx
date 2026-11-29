import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Categories from './Categories';
import categoryReducer from '../../store/categorySlice';
import * as categoryService from '../../services/categories';
import * as toast from '../../utils/toast';

// Mock the services
vi.mock('../../services/categories');
vi.mock('../../utils/toast');

describe('Categories - Delete Functionality', () => {
  let store;

  const mockCategories = [
    {
      id: 1,
      name: 'Electronics',
      description: 'Electronic items',
      status: 'active',
      children: []
    },
    {
      id: 2,
      name: 'Clothing',
      description: 'Clothing items',
      status: 'active',
      children: [
        {
          id: 3,
          name: 'Men',
          description: 'Men clothing',
          status: 'active',
          children: []
        }
      ]
    }
  ];

  beforeEach(() => {
    store = configureStore({
      reducer: {
        categories: categoryReducer
      }
    });

    // Mock toast functions
    toast.showToast = {
      success: vi.fn(),
      error: vi.fn()
    };

    // Mock category service
    categoryService.categoryService = {
      getCategories: vi.fn().mockResolvedValue({
        data: { categories: mockCategories }
      }),
      deleteCategory: vi.fn().mockResolvedValue({ success: true })
    };
  });

  it('should show confirmation modal when delete button is clicked', async () => {
    render(
      <Provider store={store}>
        <Categories />
      </Provider>
    );

    // Wait for categories to load
    await waitFor(() => {
      expect(screen.getByText('Electronics')).toBeInTheDocument();
    });

    // Find and click delete button for Electronics category
    const deleteButtons = screen.getAllByLabelText('Delete Category');
    fireEvent.click(deleteButtons[0]);

    // Check if confirmation modal appears
    await waitFor(() => {
      expect(screen.getByText('Delete Category')).toBeInTheDocument();
      expect(screen.getByText(/Are you sure you want to delete "Electronics"/)).toBeInTheDocument();
    });
  });

  it('should close modal when cancel is clicked', async () => {
    render(
      <Provider store={store}>
        <Categories />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Electronics')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButtons = screen.getAllByLabelText('Delete Category');
    fireEvent.click(deleteButtons[0]);

    // Wait for modal
    await waitFor(() => {
      expect(screen.getByText('Delete Category')).toBeInTheDocument();
    });

    // Click cancel
    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    // Modal should close
    await waitFor(() => {
      expect(screen.queryByText(/Are you sure you want to delete/)).not.toBeInTheDocument();
    });
  });

  it('should delete category successfully when confirmed', async () => {
    render(
      <Provider store={store}>
        <Categories />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Electronics')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButtons = screen.getAllByLabelText('Delete Category');
    fireEvent.click(deleteButtons[0]);

    // Wait for modal and confirm
    await waitFor(() => {
      expect(screen.getByText('Delete Category')).toBeInTheDocument();
    });

    const deleteButton = screen.getByText('Delete');
    fireEvent.click(deleteButton);

    // Check if delete service was called
    await waitFor(() => {
      expect(categoryService.categoryService.deleteCategory).toHaveBeenCalledWith(1);
      expect(toast.showToast.success).toHaveBeenCalledWith('Category deleted successfully');
    });
  });

  it('should show error when category has associated products', async () => {
    // Mock delete to return error with product count
    categoryService.categoryService.deleteCategory = vi.fn().mockRejectedValue({
      response: {
        data: {
          success: false,
          message: 'Cannot delete category with 5 associated products. Please reassign or delete the products first.',
          hasProducts: true,
          productsCount: 5
        }
      }
    });

    render(
      <Provider store={store}>
        <Categories />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Electronics')).toBeInTheDocument();
    });

    // Click delete button
    const deleteButtons = screen.getAllByLabelText('Delete Category');
    fireEvent.click(deleteButtons[0]);

    // Confirm deletion
    await waitFor(() => {
      expect(screen.getByText('Delete Category')).toBeInTheDocument();
    });

    const deleteButton = screen.getByText('Delete');
    fireEvent.click(deleteButton);

    // Check if error toast was shown with product count
    await waitFor(() => {
      expect(toast.showToast.error).toHaveBeenCalledWith(
        expect.stringContaining('Cannot delete category with 5 associated products')
      );
    });
  });

  it('should show error when category has subcategories', async () => {
    // Mock delete to return error with children count
    categoryService.categoryService.deleteCategory = vi.fn().mockRejectedValue({
      response: {
        data: {
          success: false,
          message: 'Cannot delete category with subcategories. Delete or reassign subcategories first.',
          hasChildren: true,
          childrenCount: 3
        }
      }
    });

    render(
      <Provider store={store}>
        <Categories />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Clothing')).toBeInTheDocument();
    });

    // Click delete button for Clothing (which has children)
    const deleteButtons = screen.getAllByLabelText('Delete Category');
    fireEvent.click(deleteButtons[1]);

    // Confirm deletion
    await waitFor(() => {
      expect(screen.getByText('Delete Category')).toBeInTheDocument();
    });

    const deleteButton = screen.getByText('Delete');
    fireEvent.click(deleteButton);

    // Check if error toast was shown
    await waitFor(() => {
      expect(toast.showToast.error).toHaveBeenCalledWith(
        expect.stringContaining('Cannot delete category with subcategories')
      );
    });
  });

  it('should refresh category tree after successful deletion', async () => {
    const getCategoriesSpy = vi.spyOn(categoryService.categoryService, 'getCategories');

    render(
      <Provider store={store}>
        <Categories />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Electronics')).toBeInTheDocument();
    });

    // Initial fetch
    expect(getCategoriesSpy).toHaveBeenCalledTimes(1);

    // Click delete button
    const deleteButtons = screen.getAllByLabelText('Delete Category');
    fireEvent.click(deleteButtons[0]);

    // Confirm deletion
    await waitFor(() => {
      expect(screen.getByText('Delete Category')).toBeInTheDocument();
    });

    const deleteButton = screen.getByText('Delete');
    fireEvent.click(deleteButton);

    // Check if categories were refetched after deletion
    await waitFor(() => {
      expect(getCategoriesSpy).toHaveBeenCalledTimes(2);
    });
  });
});
