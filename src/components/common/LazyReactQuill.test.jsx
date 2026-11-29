import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import LazyReactQuill from './LazyReactQuill';

// Mock react-quill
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

// Mock CSS import
vi.mock('react-quill/dist/quill.snow.css', () => ({}));

describe('LazyReactQuill', () => {
  it('renders loading skeleton initially', () => {
    render(<LazyReactQuill value="" onChange={() => {}} />);
    
    // Should show skeleton while loading
    const skeletons = document.querySelectorAll('.MuiSkeleton-root');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders ReactQuill after loading', async () => {
    const handleChange = vi.fn();
    
    render(
      <LazyReactQuill
        value="Test content"
        onChange={handleChange}
        placeholder="Enter text..."
      />
    );

    // Wait for lazy component to load
    await waitFor(() => {
      expect(screen.getByTestId('react-quill')).toBeInTheDocument();
    });

    // Verify editor is rendered
    const editor = screen.getByTestId('quill-editor');
    expect(editor).toBeInTheDocument();
    expect(editor).toHaveValue('Test content');
    expect(editor).toHaveAttribute('placeholder', 'Enter text...');
  });

  it('calls onChange when content changes', async () => {
    const handleChange = vi.fn();
    
    render(
      <LazyReactQuill
        value=""
        onChange={handleChange}
      />
    );

    // Wait for lazy component to load
    await waitFor(() => {
      expect(screen.getByTestId('react-quill')).toBeInTheDocument();
    });

    // Simulate content change
    const editor = screen.getByTestId('quill-editor');
    fireEvent.change(editor, { target: { value: 'New content' } });

    expect(handleChange).toHaveBeenCalledWith('New content');
  });

  it('uses default props when not provided', async () => {
    render(
      <LazyReactQuill
        value=""
        onChange={() => {}}
      />
    );

    // Wait for lazy component to load
    await waitFor(() => {
      expect(screen.getByTestId('react-quill')).toBeInTheDocument();
    });

    // Verify default placeholder
    const editor = screen.getByTestId('quill-editor');
    expect(editor).toHaveAttribute('placeholder', 'Enter content...');
  });

  it('accepts custom modules and formats', async () => {
    const customModules = {
      toolbar: [['bold', 'italic']]
    };
    const customFormats = ['bold', 'italic'];

    render(
      <LazyReactQuill
        value=""
        onChange={() => {}}
        modules={customModules}
        formats={customFormats}
      />
    );

    // Wait for lazy component to load
    await waitFor(() => {
      expect(screen.getByTestId('react-quill')).toBeInTheDocument();
    });

    // Component should render without errors
    expect(screen.getByTestId('react-quill')).toBeInTheDocument();
  });
});
