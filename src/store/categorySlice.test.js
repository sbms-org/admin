import { describe, it, expect, vi, beforeEach } from 'vitest';
import categoryReducer, {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
  setSelectedCategory,
  clearError
} from './categorySlice';
import { categoryService } from '../services/categories';

vi.mock('../services/categories');

describe('categorySlice', () => {
  const initialState = {
    categories: [],
    selectedCategory: null,
    loading: false,
    error: null
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return the initial state', () => {
    expect(categoryReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  describe('reducers', () => {
    it('should handle setSelectedCategory', () => {
      const category = { id: 1, name: 'Electronics' };
      const actual = categoryReducer(initialState, setSelectedCategory(category));
      expect(actual.selectedCategory).toEqual(category);
    });

    it('should handle clearError', () => {
      const stateWithError = { ...initialState, error: 'Some error' };
      const actual = categoryReducer(stateWithError, clearError());
      expect(actual.error).toBeNull();
    });
  });

  describe('fetchCategories', () => {
    it('should set loading to true when pending', () => {
      const action = { type: fetchCategories.pending.type };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should set categories when fulfilled', () => {
      const mockCategories = [
        { id: 1, name: 'Electronics', children: [] },
        { id: 2, name: 'Clothing', children: [] }
      ];
      const action = { type: fetchCategories.fulfilled.type, payload: mockCategories };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(false);
      expect(state.categories).toEqual(mockCategories);
    });

    it('should set error when rejected', () => {
      const error = 'Failed to fetch categories';
      const action = { type: fetchCategories.rejected.type, payload: error };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(false);
      expect(state.error).toBe(error);
    });
  });

  describe('createCategory', () => {
    it('should set loading to true when pending', () => {
      const action = { type: createCategory.pending.type };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should set loading to false when fulfilled', () => {
      const action = { type: createCategory.fulfilled.type };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(false);
    });

    it('should set error when rejected', () => {
      const error = 'Failed to create category';
      const action = { type: createCategory.rejected.type, payload: error };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(false);
      expect(state.error).toBe(error);
    });
  });

  describe('updateCategory', () => {
    it('should set loading to true when pending', () => {
      const action = { type: updateCategory.pending.type };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should set loading to false when fulfilled', () => {
      const action = { type: updateCategory.fulfilled.type };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(false);
    });

    it('should set error when rejected', () => {
      const error = 'Failed to update category';
      const action = { type: updateCategory.rejected.type, payload: error };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(false);
      expect(state.error).toBe(error);
    });
  });

  describe('deleteCategory', () => {
    it('should set loading to true when pending', () => {
      const action = { type: deleteCategory.pending.type };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should set loading to false when fulfilled', () => {
      const action = { type: deleteCategory.fulfilled.type };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(false);
    });

    it('should set error when rejected', () => {
      const error = 'Failed to delete category';
      const action = { type: deleteCategory.rejected.type, payload: error };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(false);
      expect(state.error).toBe(error);
    });
  });

  describe('reorderCategories', () => {
    it('should set loading to true when pending', () => {
      const action = { type: reorderCategories.pending.type };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should set loading to false when fulfilled', () => {
      const action = { type: reorderCategories.fulfilled.type };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(false);
    });

    it('should set error when rejected', () => {
      const error = 'Failed to reorder categories';
      const action = { type: reorderCategories.rejected.type, payload: error };
      const state = categoryReducer(initialState, action);
      expect(state.loading).toBe(false);
      expect(state.error).toBe(error);
    });
  });
});
