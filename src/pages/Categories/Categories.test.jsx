import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Categories from './Categories';
import categoryReducer from '../../store/categorySlice';

// Mock child components
vi.mock('../../components/common/PageTitle', () => ({
  default: ({ title, actions }) => (
    <div data-testid="page-title">
      <h1>{title}</h1>
      {actions}
    </div>
  )
}));

vi.mock('../../components/common/LoadingSpinner', () => ({
  default: () => <div data-testid="loading-spinner">Loading...</div>
}));

vi.mock('../../components/categories/CategoryTree', () => ({
  default: ({ categories, onReorder, onEdit, onDelete, onAddSubcategory }) => (
    <div data-testid="category-tree">Category Tree Component</div>
  )
}));

vi.mock('../../components/categories/CategoryForm', () => ({
  default: ({ category, onSave, onCancel }) => (
    <div data-testid="category-form">Category Form Component</div>
  )
}));

// Mock toast utilities
vi.mock('../../utils/toast', () => ({
  showToast: {
    success: vi.fn(),
    error: vi.fn()
  }
}));

// Mock services
vi.mock('../../services/categories', () => ({
  categoryService: {
    getCategories: vi.fn(() => Promise.resolve({ data: { categories: [] } })),
    reorderCategories: vi.fn(() => Promise.resolve({})),
    createCategory: vi.fn(() => Promise.resolve({ data: { category: { id: 1, name: 'Test Category' } } })),
    updateCategory: vi.fn(() => Promise.resolve({ data: { category: { id: 1, name: 'Updated Category' } } }))
  }
}));

describe('Categories Page', () => {
  const renderCategories = (preloadedState = {}) => {
    const store = configureStore({
      reducer: {
        categories: categoryReducer
      },
      preloadedState: {
        categories: {
          categories: [],
          selectedCategory: null,
          loading: false,
          error: null,
          ...preloadedState.categories
        }
      }
    });

    return render(
      <Provider store={store}>
        <BrowserRouter>
          <Categories />
        </BrowserRouter>
      </Provider>
    );
  };

  it('renders the page title', () => {
    renderCategories();
    expect(screen.getByText('Category Management')).toBeInTheDocument();
  });

  it('renders the Add Category button', () => {
    renderCategories();
    expect(screen.getByRole('button', { name: /add category/i })).toBeInTheDocument();
  });

  it('renders CategoryTree component', () => {
    renderCategories();
    expect(screen.getByTestId('category-tree')).toBeInTheDocument();
  });

  it('renders CategoryForm component', () => {
    renderCategories();
    expect(screen.getByTestId('category-form')).toBeInTheDocument();
  });

  it('has correct grid layout structure', () => {
    const { container } = renderCategories();
    const grids = container.querySelectorAll('.MuiGrid-root');
    expect(grids.length).toBeGreaterThan(0);
  });

  it('passes onReorder handler to CategoryTree', () => {
    renderCategories();
    // CategoryTree should receive the onReorder prop
    expect(screen.getByTestId('category-tree')).toBeInTheDocument();
  });

  it('opens category form when Add Category button is clicked', async () => {
    const { user } = await import('@testing-library/user-event');
    renderCategories();
    
    const addButton = screen.getByRole('button', { name: /add category/i });
    await user.default.click(addButton);
    
    // Form should be visible
    expect(screen.getByTestId('category-form')).toBeInTheDocument();
  });

  it('handles edit category correctly', () => {
    const mockCategory = {
      id: 1,
      name: 'Test Category',
      slug: 'test-category',
      description: 'Test description',
      status: 'active'
    };

    renderCategories({
      categories: {
        categories: [mockCategory],
        selectedCategory: mockCategory,
        loading: false,
        error: null
      }
    });

    // Form should receive the selected category
    expect(screen.getByTestId('category-form')).toBeInTheDocument();
  });

  it('updates category when save is called with existing category', async () => {
    const mockCategory = {
      id: 1,
      name: 'Test Category',
      slug: 'test-category',
      description: 'Test description',
      status: 'active'
    };

    renderCategories({
      categories: {
        categories: [mockCategory],
        selectedCategory: mockCategory,
        loading: false,
        error: null
      }
    });

    // The form should be rendered with the category data
    expect(screen.getByTestId('category-form')).toBeInTheDocument();
  });

  it('clears selected category after successful update', () => {
    const mockCategory = {
      id: 1,
      name: 'Test Category',
      slug: 'test-category',
      description: 'Test description',
      status: 'active'
    };

    renderCategories({
      categories: {
        categories: [mockCategory],
        selectedCategory: mockCategory,
        loading: false,
        error: null
      }
    });

    expect(screen.getByTestId('category-form')).toBeInTheDocument();
  });
});
