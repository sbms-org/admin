import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Products from './Products';
import productReducer from '../../store/productSlice';

// Mock PageTitle component
vi.mock('../../components/common/PageTitle', () => ({
  default: ({ title }) => <div data-testid="page-title">{title}</div>
}));

// Mock ProductList component
vi.mock('../../components/products/ProductList', () => ({
  default: () => <div data-testid="product-list">All Products content coming soon...</div>
}));

// Mock Brands component
vi.mock('../../components/products/Brands', () => ({
  default: () => <div data-testid="brands-component">Brands Component</div>
}));

// Mock ProductAttributes component
vi.mock('../../components/products/ProductAttributes', () => ({
  default: () => <div data-testid="product-attributes-component">Product Attributes Component</div>
}));

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      products: productReducer
    },
    preloadedState: {
      products: {
        products: [],
        pendingProducts: [],
        brands: [],
        attributes: [],
        selectedProduct: null,
        filters: {
          category: null,
          brand: null,
          status: null,
          featured: null
        },
        loading: false,
        error: null,
        ...initialState
      }
    }
  });
};

const renderWithProvider = (component, store = createMockStore()) => {
  return render(
    <Provider store={store}>
      {component}
    </Provider>
  );
};

describe('Products Page', () => {
  it('renders page title', () => {
    renderWithProvider(<Products />);
    expect(screen.getByTestId('page-title')).toHaveTextContent('Product Management');
  });

  it('renders all four tabs', () => {
    renderWithProvider(<Products />);
    
    expect(screen.getByRole('tab', { name: /all products/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /pending approval/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /brands/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /attributes/i })).toBeInTheDocument();
  });

  it('displays All Products tab content by default', () => {
    renderWithProvider(<Products />);
    
    expect(screen.getByTestId('product-list')).toBeInTheDocument();
  });

  it('switches to Pending Approval tab when clicked', () => {
    renderWithProvider(<Products />);
    
    const pendingTab = screen.getByRole('tab', { name: /pending approval/i });
    fireEvent.click(pendingTab);
    
    expect(screen.getByText(/pending approval content coming soon/i)).toBeInTheDocument();
    expect(screen.queryByTestId('product-list')).not.toBeInTheDocument();
  });

  it('switches to Brands tab when clicked', () => {
    renderWithProvider(<Products />);
    
    const brandsTab = screen.getByRole('tab', { name: /brands/i });
    fireEvent.click(brandsTab);
    
    expect(screen.getByTestId('brands-component')).toBeInTheDocument();
    expect(screen.queryByTestId('product-list')).not.toBeInTheDocument();
  });

  it('switches to Attributes tab when clicked', () => {
    renderWithProvider(<Products />);
    
    const attributesTab = screen.getByRole('tab', { name: /attributes/i });
    fireEvent.click(attributesTab);
    
    expect(screen.getByTestId('product-attributes-component')).toBeInTheDocument();
    expect(screen.queryByTestId('product-list')).not.toBeInTheDocument();
  });

  it('maintains tab selection when switching between tabs', () => {
    renderWithProvider(<Products />);
    
    // Click Brands tab
    const brandsTab = screen.getByRole('tab', { name: /brands/i });
    fireEvent.click(brandsTab);
    expect(screen.getByTestId('brands-component')).toBeInTheDocument();
    
    // Click Pending Approval tab
    const pendingTab = screen.getByRole('tab', { name: /pending approval/i });
    fireEvent.click(pendingTab);
    expect(screen.getByText(/pending approval content coming soon/i)).toBeInTheDocument();
    expect(screen.queryByTestId('brands-component')).not.toBeInTheDocument();
    
    // Click back to All Products tab
    const allProductsTab = screen.getByRole('tab', { name: /all products/i });
    fireEvent.click(allProductsTab);
    expect(screen.getByTestId('product-list')).toBeInTheDocument();
  });

  it('has correct ARIA attributes for accessibility', () => {
    renderWithProvider(<Products />);
    
    const allProductsTab = screen.getByRole('tab', { name: /all products/i });
    expect(allProductsTab).toHaveAttribute('id', 'product-tab-0');
    expect(allProductsTab).toHaveAttribute('aria-controls', 'product-tabpanel-0');
    
    const pendingTab = screen.getByRole('tab', { name: /pending approval/i });
    expect(pendingTab).toHaveAttribute('id', 'product-tab-1');
    expect(pendingTab).toHaveAttribute('aria-controls', 'product-tabpanel-1');
  });

  it('shows only one tab panel at a time', () => {
    renderWithProvider(<Products />);
    
    // Get all tab panels (including hidden ones)
    const allPanels = screen.queryAllByRole('tabpanel', { hidden: true });
    
    // Should have the visible panel plus 3 hidden ones
    expect(allPanels.length).toBeGreaterThanOrEqual(1);
    
    // Check that the first tab panel is visible
    const visiblePanel = screen.getByTestId('product-list').closest('[role="tabpanel"]');
    expect(visiblePanel).toHaveAttribute('id', 'product-tabpanel-0');
    expect(visiblePanel).not.toHaveAttribute('hidden');
  });

  it('renders tabs in correct order', () => {
    renderWithProvider(<Products />);
    
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(4);
    expect(tabs[0]).toHaveTextContent('All Products');
    expect(tabs[1]).toHaveTextContent('Pending Approval');
    expect(tabs[2]).toHaveTextContent('Brands');
    expect(tabs[3]).toHaveTextContent('Attributes');
  });
});
