import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  IMAGE_FORMATS,
  QUALITY_PRESETS,
  IMAGE_BREAKPOINTS,
  getRecommendedFormat,
  generateSrcSet,
  getOptimalQuality,
  calculateOptimalDimensions,
  formatFileSize,
  validateImage,
  OPTIMIZATION_GUIDELINES
} from './imageOptimization';

describe('imageOptimization', () => {
  describe('Constants', () => {
    it('should export IMAGE_FORMATS', () => {
      expect(IMAGE_FORMATS).toEqual({
        WEBP: 'webp',
        AVIF: 'avif',
        JPEG: 'jpeg',
        PNG: 'png',
        SVG: 'svg'
      });
    });

    it('should export QUALITY_PRESETS', () => {
      expect(QUALITY_PRESETS).toEqual({
        HIGH: 90,
        MEDIUM: 75,
        LOW: 60
      });
    });

    it('should export IMAGE_BREAKPOINTS', () => {
      expect(IMAGE_BREAKPOINTS).toEqual({
        MOBILE: 375,
        TABLET: 768,
        DESKTOP: 1920
      });
    });
  });

  describe('getRecommendedFormat', () => {
    beforeEach(() => {
      // Mock canvas toDataURL
      global.document = {
        createElement: vi.fn(() => ({
          toDataURL: vi.fn((format) => {
            if (format === 'image/webp') return 'data:image/webp';
            if (format === 'image/avif') return 'data:image/avif';
            return 'data:image/png';
          })
        }))
      };
    });

    it('should return SVG for SVG format', () => {
      const result = getRecommendedFormat(IMAGE_FORMATS.SVG);
      expect(result).toBe(IMAGE_FORMATS.SVG);
    });

    it('should recommend modern format when supported', () => {
      const result = getRecommendedFormat(IMAGE_FORMATS.JPEG);
      // Should return AVIF or WebP depending on browser support
      expect([IMAGE_FORMATS.AVIF, IMAGE_FORMATS.WEBP]).toContain(result);
    });
  });

  describe('generateSrcSet', () => {
    it('should generate srcset for default widths', () => {
      const result = generateSrcSet('/images/product.jpg');
      expect(result).toBe(
        '/images/product-375w.jpg 375w, /images/product-768w.jpg 768w, /images/product-1920w.jpg 1920w'
      );
    });

    it('should generate srcset for custom widths', () => {
      const result = generateSrcSet('/images/product.jpg', [400, 800]);
      expect(result).toBe(
        '/images/product-400w.jpg 400w, /images/product-800w.jpg 800w'
      );
    });

    it('should handle different file extensions', () => {
      const result = generateSrcSet('/images/product.webp', [400]);
      expect(result).toBe('/images/product-400w.webp 400w');
    });
  });

  describe('getOptimalQuality', () => {
    it('should return HIGH quality for hero images', () => {
      expect(getOptimalQuality('hero')).toBe(QUALITY_PRESETS.HIGH);
      expect(getOptimalQuality('featured')).toBe(QUALITY_PRESETS.HIGH);
    });

    it('should return MEDIUM quality for product images', () => {
      expect(getOptimalQuality('product')).toBe(QUALITY_PRESETS.MEDIUM);
      expect(getOptimalQuality('thumbnail')).toBe(QUALITY_PRESETS.MEDIUM);
      expect(getOptimalQuality('avatar')).toBe(QUALITY_PRESETS.MEDIUM);
    });

    it('should return LOW quality for background images', () => {
      expect(getOptimalQuality('background')).toBe(QUALITY_PRESETS.LOW);
      expect(getOptimalQuality('decorative')).toBe(QUALITY_PRESETS.LOW);
    });

    it('should return MEDIUM quality for unknown use case', () => {
      expect(getOptimalQuality('unknown')).toBe(QUALITY_PRESETS.MEDIUM);
    });
  });

  describe('calculateOptimalDimensions', () => {
    it('should maintain aspect ratio when scaling down width', () => {
      const result = calculateOptimalDimensions(2000, 1000, 1000, 2000);
      expect(result).toEqual({ width: 1000, height: 500 });
    });

    it('should maintain aspect ratio when scaling down height', () => {
      const result = calculateOptimalDimensions(1000, 2000, 2000, 1000);
      expect(result).toEqual({ width: 500, height: 1000 });
    });

    it('should not scale up if within limits', () => {
      const result = calculateOptimalDimensions(800, 600, 1000, 1000);
      expect(result).toEqual({ width: 800, height: 600 });
    });

    it('should handle square images', () => {
      const result = calculateOptimalDimensions(2000, 2000, 1000, 1000);
      expect(result).toEqual({ width: 1000, height: 1000 });
    });

    it('should round dimensions to integers', () => {
      const result = calculateOptimalDimensions(1920, 1080, 800, 600);
      expect(result.width).toBe(Math.round(result.width));
      expect(result.height).toBe(Math.round(result.height));
    });
  });

  describe('formatFileSize', () => {
    it('should format bytes', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(500)).toBe('500 Bytes');
    });

    it('should format kilobytes', () => {
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
    });

    it('should format megabytes', () => {
      expect(formatFileSize(1024 * 1024)).toBe('1 MB');
      expect(formatFileSize(1024 * 1024 * 2.5)).toBe('2.5 MB');
    });

    it('should format gigabytes', () => {
      expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB');
    });

    it('should round to 2 decimal places', () => {
      expect(formatFileSize(1234567)).toBe('1.18 MB');
    });
  });

  describe('validateImage', () => {
    const createMockFile = (type, size) => ({
      type,
      size,
      name: 'test.jpg'
    });

    it('should validate correct image format', () => {
      const file = createMockFile('image/jpeg', 1024 * 1024);
      const result = validateImage(file);
      expect(result.valid).toBe(true);
      expect(result.error).toBe(null);
    });

    it('should reject invalid format', () => {
      const file = createMockFile('application/pdf', 1024);
      const result = validateImage(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Invalid format');
    });

    it('should reject file exceeding max size', () => {
      const file = createMockFile('image/jpeg', 10 * 1024 * 1024);
      const result = validateImage(file, { maxSize: 5 * 1024 * 1024 });
      expect(result.valid).toBe(false);
      expect(result.error).toContain('File too large');
    });

    it('should accept file within size limit', () => {
      const file = createMockFile('image/jpeg', 3 * 1024 * 1024);
      const result = validateImage(file, { maxSize: 5 * 1024 * 1024 });
      expect(result.valid).toBe(true);
    });

    it('should respect custom allowed formats', () => {
      const file = createMockFile('image/gif', 1024);
      const result = validateImage(file, {
        allowedFormats: ['image/jpeg', 'image/png']
      });
      expect(result.valid).toBe(false);
    });

    it('should validate WebP format', () => {
      const file = createMockFile('image/webp', 1024 * 1024);
      const result = validateImage(file);
      expect(result.valid).toBe(true);
    });
  });

  describe('OPTIMIZATION_GUIDELINES', () => {
    it('should export format guidelines', () => {
      expect(OPTIMIZATION_GUIDELINES.formats).toBeDefined();
      expect(OPTIMIZATION_GUIDELINES.formats.photos).toBeDefined();
      expect(OPTIMIZATION_GUIDELINES.formats.icons).toBeDefined();
    });

    it('should export compression guidelines', () => {
      expect(OPTIMIZATION_GUIDELINES.compression).toBeDefined();
      expect(OPTIMIZATION_GUIDELINES.compression.hero).toBeDefined();
      expect(OPTIMIZATION_GUIDELINES.compression.product).toBeDefined();
    });

    it('should export dimension guidelines', () => {
      expect(OPTIMIZATION_GUIDELINES.dimensions).toBeDefined();
      expect(OPTIMIZATION_GUIDELINES.dimensions.hero).toBeDefined();
      expect(OPTIMIZATION_GUIDELINES.dimensions.thumbnail).toBeDefined();
    });

    it('should export file size guidelines', () => {
      expect(OPTIMIZATION_GUIDELINES.fileSize).toBeDefined();
      expect(OPTIMIZATION_GUIDELINES.fileSize.hero).toBeDefined();
      expect(OPTIMIZATION_GUIDELINES.fileSize.icon).toBeDefined();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty srcset widths array', () => {
      const result = generateSrcSet('/images/product.jpg', []);
      expect(result).toBe('');
    });

    it('should handle very large dimensions', () => {
      const result = calculateOptimalDimensions(10000, 10000, 1920, 1080);
      expect(result.width).toBeLessThanOrEqual(1920);
      expect(result.height).toBeLessThanOrEqual(1080);
    });

    it('should handle zero file size', () => {
      const result = formatFileSize(0);
      expect(result).toBe('0 Bytes');
    });

    it('should handle negative dimensions gracefully', () => {
      const result = calculateOptimalDimensions(-100, -100, 1000, 1000);
      // Should handle gracefully without throwing
      expect(result).toBeDefined();
    });
  });

  describe('Integration', () => {
    it('should work together for complete optimization workflow', () => {
      // 1. Validate image
      const file = { type: 'image/jpeg', size: 2 * 1024 * 1024, name: 'test.jpg' };
      const validation = validateImage(file);
      expect(validation.valid).toBe(true);

      // 2. Get optimal quality
      const quality = getOptimalQuality('product');
      expect(quality).toBe(75);

      // 3. Calculate dimensions
      const dimensions = calculateOptimalDimensions(2000, 2000, 800, 800);
      expect(dimensions).toEqual({ width: 800, height: 800 });

      // 4. Generate srcset
      const srcSet = generateSrcSet('/images/product.jpg', [400, 800]);
      expect(srcSet).toContain('400w');
      expect(srcSet).toContain('800w');

      // 5. Format file size
      const sizeStr = formatFileSize(file.size);
      expect(sizeStr).toBe('2 MB');
    });
  });
});
