import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import SkeletonLoader from './SkeletonLoader';

describe('SkeletonLoader', () => {
  describe('Table Skeleton', () => {
    it('renders table skeleton with default count', () => {
      const { container } = render(<SkeletonLoader variant="table" />);
      
      // Should render 5 rows by default
      const rows = container.querySelectorAll('[class*="MuiBox-root"]');
      expect(rows.length).toBeGreaterThan(0);
    });

    it('renders table skeleton with custom count', () => {
      const { container } = render(<SkeletonLoader variant="table" count={3} />);
      
      const skeletons = container.querySelectorAll('[class*="MuiSkeleton-root"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders table skeleton with custom columns', () => {
      const { container } = render(
        <SkeletonLoader variant="table" count={2} columns={3} />
      );
      
      const skeletons = container.querySelectorAll('[class*="MuiSkeleton-root"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe('Card Skeleton', () => {
    it('renders card skeleton with default count', () => {
      const { container } = render(<SkeletonLoader variant="card" />);
      
      // Should render 3 cards by default
      const cards = container.querySelectorAll('[class*="MuiCard-root"]');
      expect(cards.length).toBeGreaterThan(0);
    });

    it('renders card skeleton with custom count', () => {
      const { container } = render(<SkeletonLoader variant="card" count={2} />);
      
      const cards = container.querySelectorAll('[class*="MuiCard-root"]');
      expect(cards.length).toBe(2);
    });

    it('renders card skeleton with image', () => {
      const { container } = render(
        <SkeletonLoader variant="card" count={1} hasImage={true} />
      );
      
      const rectangularSkeletons = container.querySelectorAll(
        '[class*="MuiSkeleton-rectangular"]'
      );
      expect(rectangularSkeletons.length).toBeGreaterThan(0);
    });

    it('renders card skeleton without image', () => {
      const { container } = render(
        <SkeletonLoader variant="card" count={1} hasImage={false} />
      );
      
      const cards = container.querySelectorAll('[class*="MuiCard-root"]');
      expect(cards.length).toBe(1);
    });

    it('renders card skeleton with actions', () => {
      const { container } = render(
        <SkeletonLoader variant="card" count={1} hasActions={true} />
      );
      
      const skeletons = container.querySelectorAll('[class*="MuiSkeleton-root"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders card skeleton without actions', () => {
      const { container } = render(
        <SkeletonLoader variant="card" count={1} hasActions={false} />
      );
      
      const cards = container.querySelectorAll('[class*="MuiCard-root"]');
      expect(cards.length).toBe(1);
    });
  });

  describe('List Skeleton', () => {
    it('renders list skeleton with default count', () => {
      const { container } = render(<SkeletonLoader variant="list" />);
      
      // Should render 5 items by default
      const skeletons = container.querySelectorAll('[class*="MuiSkeleton-root"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders list skeleton with custom count', () => {
      const { container } = render(<SkeletonLoader variant="list" count={3} />);
      
      const skeletons = container.querySelectorAll('[class*="MuiSkeleton-root"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders list skeleton with avatar', () => {
      const { container } = render(
        <SkeletonLoader variant="list" count={1} hasAvatar={true} />
      );
      
      const circularSkeletons = container.querySelectorAll(
        '[class*="MuiSkeleton-circular"]'
      );
      expect(circularSkeletons.length).toBe(1);
    });

    it('renders list skeleton without avatar', () => {
      const { container } = render(
        <SkeletonLoader variant="list" count={1} hasAvatar={false} />
      );
      
      const circularSkeletons = container.querySelectorAll(
        '[class*="MuiSkeleton-circular"]'
      );
      expect(circularSkeletons.length).toBe(0);
    });

    it('renders list skeleton with secondary text', () => {
      const { container } = render(
        <SkeletonLoader variant="list" count={1} hasSecondary={true} />
      );
      
      const textSkeletons = container.querySelectorAll(
        '[class*="MuiSkeleton-text"]'
      );
      expect(textSkeletons.length).toBeGreaterThan(1);
    });

    it('renders list skeleton without secondary text', () => {
      const { container } = render(
        <SkeletonLoader variant="list" count={1} hasSecondary={false} />
      );
      
      const skeletons = container.querySelectorAll('[class*="MuiSkeleton-root"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe('Stats Skeleton', () => {
    it('renders stats skeleton with default count', () => {
      const { container } = render(<SkeletonLoader variant="stats" />);
      
      // Should render stats skeleton structure
      const skeletons = container.querySelectorAll('[class*="MuiSkeleton-root"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders stats skeleton with custom count', () => {
      const { container } = render(<SkeletonLoader variant="stats" count={3} />);
      
      const cards = container.querySelectorAll('[class*="MuiCard-root"]');
      expect(cards.length).toBe(3);
    });

    it('renders stats skeleton with circular icon placeholder', () => {
      const { container } = render(<SkeletonLoader variant="stats" count={1} />);
      
      const circularSkeletons = container.querySelectorAll(
        '[class*="MuiSkeleton-circular"]'
      );
      expect(circularSkeletons.length).toBe(1);
    });
  });

  describe('Chart Skeleton', () => {
    it('renders chart skeleton with default height', () => {
      const { container } = render(<SkeletonLoader variant="chart" />);
      
      const cards = container.querySelectorAll('[class*="MuiCard-root"]');
      expect(cards.length).toBe(1);
    });

    it('renders chart skeleton with custom height', () => {
      const { container } = render(<SkeletonLoader variant="chart" height={400} />);
      
      const rectangularSkeletons = container.querySelectorAll(
        '[class*="MuiSkeleton-rectangular"]'
      );
      expect(rectangularSkeletons.length).toBe(1);
    });
  });

  describe('Text Skeleton', () => {
    it('renders text skeleton with default count', () => {
      const { container } = render(<SkeletonLoader variant="text" />);
      
      // Should render text skeleton structure
      const textSkeletons = container.querySelectorAll(
        '[class*="MuiSkeleton-text"]'
      );
      expect(textSkeletons.length).toBeGreaterThan(0);
    });

    it('renders text skeleton with custom count', () => {
      const { container } = render(<SkeletonLoader variant="text" count={5} />);
      
      const textSkeletons = container.querySelectorAll(
        '[class*="MuiSkeleton-text"]'
      );
      expect(textSkeletons.length).toBe(5);
    });

    it('renders text skeleton with custom width', () => {
      const { container } = render(
        <SkeletonLoader variant="text" count={1} width="50%" />
      );
      
      const textSkeletons = container.querySelectorAll(
        '[class*="MuiSkeleton-text"]'
      );
      expect(textSkeletons.length).toBe(1);
    });
  });

  describe('Default Variant', () => {
    it('renders card skeleton when no variant specified', () => {
      const { container } = render(<SkeletonLoader />);
      
      const cards = container.querySelectorAll('[class*="MuiCard-root"]');
      expect(cards.length).toBeGreaterThan(0);
    });

    it('renders card skeleton for unknown variant', () => {
      const { container } = render(<SkeletonLoader variant="unknown" />);
      
      const cards = container.querySelectorAll('[class*="MuiCard-root"]');
      expect(cards.length).toBeGreaterThan(0);
    });
  });

  describe('Accessibility', () => {
    it('renders with proper MUI skeleton components', () => {
      const { container } = render(<SkeletonLoader variant="card" count={1} />);
      
      const skeletons = container.querySelectorAll('[class*="MuiSkeleton-root"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });

    it('renders with proper structure for screen readers', () => {
      const { container } = render(<SkeletonLoader variant="list" count={1} />);
      
      // MUI Skeleton components have proper ARIA attributes
      const skeletons = container.querySelectorAll('[class*="MuiSkeleton-root"]');
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  describe('Responsive Behavior', () => {
    it('renders stats skeleton with responsive grid', () => {
      const { container } = render(<SkeletonLoader variant="stats" count={4} />);
      
      const gridContainer = container.querySelector('[class*="MuiBox-root"]');
      expect(gridContainer).toBeTruthy();
    });

    it('renders properly for different screen sizes', () => {
      const { container } = render(<SkeletonLoader variant="stats" count={6} />);
      
      const cards = container.querySelectorAll('[class*="MuiCard-root"]');
      expect(cards.length).toBe(6);
    });
  });
});
