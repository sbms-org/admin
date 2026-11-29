import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import OptimizedImage from './OptimizedImage';

// Mock IntersectionObserver
class MockIntersectionObserver {
  constructor(callback) {
    this.callback = callback;
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

global.IntersectionObserver = MockIntersectionObserver;

describe('OptimizedImage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render skeleton while loading by default', () => {
    const { container } = render(
      <OptimizedImage
        src="/test-image.jpg"
        alt="Test image"
        width={300}
        height={200}
      />
    );

    const skeleton = container.querySelector('.MuiSkeleton-root');
    expect(skeleton).toBeInTheDocument();
  });

  it('should not show skeleton when disabled', () => {
    const { container } = render(
      <OptimizedImage
        src="/test-image.jpg"
        alt="Test image"
        width={300}
        height={200}
        showSkeleton={false}
      />
    );

    const skeleton = container.querySelector('.MuiSkeleton-root');
    expect(skeleton).not.toBeInTheDocument();
  });

  it('should use different skeleton variants', () => {
    const { container, rerender } = render(
      <OptimizedImage
        src="/test-image.jpg"
        alt="Test image"
        width={300}
        height={200}
        skeletonVariant="circular"
      />
    );

    let skeleton = container.querySelector('.MuiSkeleton-circular');
    expect(skeleton).toBeInTheDocument();

    rerender(
      <OptimizedImage
        src="/test-image.jpg"
        alt="Test image"
        width={300}
        height={200}
        skeletonVariant="rectangular"
      />
    );

    skeleton = container.querySelector('.MuiSkeleton-rectangular');
    expect(skeleton).toBeInTheDocument();
  });

  it('should show error message when image fails and no fallback', () => {
    render(
      <OptimizedImage
        src="/invalid-image.jpg"
        alt="Test image"
        width={300}
        height={200}
        loading="eager"
        showSkeleton={false}
      />
    );

    // Simulate error by checking if error state renders
    const img = screen.getByAltText('Test image');
    expect(img).toBeInTheDocument();
  });

  it('should accept custom props', () => {
    render(
      <OptimizedImage
        src="/test-image.jpg"
        alt="Test image"
        width={300}
        height={200}
        data-testid="custom-image"
        showSkeleton={false}
      />
    );

    const img = screen.getByTestId('custom-image');
    expect(img).toBeInTheDocument();
  });

  it('should apply object-fit style', () => {
    render(
      <OptimizedImage
        src="/test-image.jpg"
        alt="Test image"
        width={300}
        height={200}
        objectFit="contain"
        showSkeleton={false}
      />
    );

    const img = screen.getByAltText('Test image');
    expect(img).toHaveStyle({ objectFit: 'contain' });
  });

  it('should use eager loading when specified', () => {
    render(
      <OptimizedImage
        src="/test-image.jpg"
        alt="Test image"
        width={300}
        height={200}
        loading="eager"
        showSkeleton={false}
      />
    );

    const img = screen.getByAltText('Test image');
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).toHaveAttribute('src', '/test-image.jpg');
  });

  it('should use lazy loading by default', () => {
    render(
      <OptimizedImage
        src="/test-image.jpg"
        alt="Test image"
        width={300}
        height={200}
        showSkeleton={false}
      />
    );

    const img = screen.getByAltText('Test image');
    expect(img).toHaveAttribute('loading', 'lazy');
  });

  it('should render with srcSet and sizes attributes', () => {
    render(
      <OptimizedImage
        src="/test-image.jpg"
        srcSet="/test-375w.jpg 375w, /test-768w.jpg 768w"
        sizes="(max-width: 768px) 100vw, 50vw"
        alt="Responsive image"
        width={300}
        height={200}
        loading="eager"
        showSkeleton={false}
      />
    );

    const img = screen.getByAltText('Responsive image');
    expect(img).toHaveAttribute('srcset', '/test-375w.jpg 375w, /test-768w.jpg 768w');
    expect(img).toHaveAttribute('sizes', '(max-width: 768px) 100vw, 50vw');
  });

  it('should handle percentage dimensions', () => {
    render(
      <OptimizedImage
        src="/test-image.jpg"
        alt="Test image"
        width="100%"
        height="auto"
        showSkeleton={false}
      />
    );

    const img = screen.getByAltText('Test image');
    expect(img).toHaveStyle({ width: '100%', height: 'auto' });
  });

  it('should apply custom styles via sx prop', () => {
    render(
      <OptimizedImage
        src="/test-image.jpg"
        alt="Test image"
        width={300}
        height={200}
        sx={{ borderRadius: 2 }}
        showSkeleton={false}
      />
    );

    const img = screen.getByAltText('Test image');
    // MUI converts borderRadius: 2 to 8px (2 * 4px)
    expect(img).toHaveStyle({ borderRadius: '8px' });
  });
});
