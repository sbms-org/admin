import { describe, it, expect } from 'vitest';
import {
  hexToRgb,
  getRelativeLuminance,
  getContrastRatio,
  meetsAANormalText,
  meetsAALargeText,
  meetsAAUIComponents,
  meetsAAANormalText,
  meetsAAALargeText,
  verifyColorPair,
  getComplianceLevel,
  verifyThemePalette,
  formatComplianceReport
} from './colorContrast';

describe('colorContrast utility', () => {
  describe('hexToRgb', () => {
    it('should convert hex to RGB with hash', () => {
      const result = hexToRgb('#FFFFFF');
      expect(result).toEqual({ r: 255, g: 255, b: 255 });
    });

    it('should convert hex to RGB without hash', () => {
      const result = hexToRgb('000000');
      expect(result).toEqual({ r: 0, g: 0, b: 0 });
    });

    it('should convert color hex values correctly', () => {
      const result = hexToRgb('#FF7F3F');
      expect(result).toEqual({ r: 255, g: 127, b: 63 });
    });
  });

  describe('getRelativeLuminance', () => {
    it('should calculate luminance for white', () => {
      const rgb = { r: 255, g: 255, b: 255 };
      const luminance = getRelativeLuminance(rgb);
      expect(luminance).toBeCloseTo(1.0, 2);
    });

    it('should calculate luminance for black', () => {
      const rgb = { r: 0, g: 0, b: 0 };
      const luminance = getRelativeLuminance(rgb);
      expect(luminance).toBeCloseTo(0.0, 2);
    });

    it('should calculate luminance for gray', () => {
      const rgb = { r: 128, g: 128, b: 128 };
      const luminance = getRelativeLuminance(rgb);
      expect(luminance).toBeGreaterThan(0);
      expect(luminance).toBeLessThan(1);
    });
  });

  describe('getContrastRatio', () => {
    it('should calculate maximum contrast (black on white)', () => {
      const ratio = getContrastRatio('#000000', '#FFFFFF');
      expect(ratio).toBeCloseTo(21, 0);
    });

    it('should calculate minimum contrast (same color)', () => {
      const ratio = getContrastRatio('#FFFFFF', '#FFFFFF');
      expect(ratio).toBeCloseTo(1, 0);
    });

    it('should calculate contrast regardless of color order', () => {
      const ratio1 = getContrastRatio('#000000', '#FFFFFF');
      const ratio2 = getContrastRatio('#FFFFFF', '#000000');
      expect(ratio1).toBeCloseTo(ratio2, 2);
    });

    it('should calculate contrast for theme colors', () => {
      // Primary color on white
      const ratio = getContrastRatio('#0B4F6C', '#FFFFFF');
      expect(ratio).toBeGreaterThan(4.5); // Should meet AA normal text
    });
  });

  describe('WCAG AA compliance checks', () => {
    it('should pass AA normal text with 4.5:1 ratio', () => {
      expect(meetsAANormalText(4.5)).toBe(true);
      expect(meetsAANormalText(4.6)).toBe(true);
      expect(meetsAANormalText(4.4)).toBe(false);
    });

    it('should pass AA large text with 3:1 ratio', () => {
      expect(meetsAALargeText(3.0)).toBe(true);
      expect(meetsAALargeText(3.1)).toBe(true);
      expect(meetsAALargeText(2.9)).toBe(false);
    });

    it('should pass AA UI components with 3:1 ratio', () => {
      expect(meetsAAUIComponents(3.0)).toBe(true);
      expect(meetsAAUIComponents(3.1)).toBe(true);
      expect(meetsAAUIComponents(2.9)).toBe(false);
    });
  });

  describe('WCAG AAA compliance checks', () => {
    it('should pass AAA normal text with 7:1 ratio', () => {
      expect(meetsAAANormalText(7.0)).toBe(true);
      expect(meetsAAANormalText(7.1)).toBe(true);
      expect(meetsAAANormalText(6.9)).toBe(false);
    });

    it('should pass AAA large text with 4.5:1 ratio', () => {
      expect(meetsAAALargeText(4.5)).toBe(true);
      expect(meetsAAALargeText(4.6)).toBe(true);
      expect(meetsAAALargeText(4.4)).toBe(false);
    });
  });

  describe('verifyColorPair', () => {
    it('should verify compliant color pair', () => {
      const result = verifyColorPair('#000000', '#FFFFFF', 'normal');
      expect(result.aaCompliant).toBe(true);
      expect(result.aaaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThan(4.5);
    });

    it('should verify non-compliant color pair', () => {
      const result = verifyColorPair('#CCCCCC', '#FFFFFF', 'normal');
      expect(result.aaCompliant).toBe(false);
      expect(result.ratio).toBeLessThan(4.5);
    });

    it('should include all required fields', () => {
      const result = verifyColorPair('#000000', '#FFFFFF', 'normal');
      expect(result).toHaveProperty('ratio');
      expect(result).toHaveProperty('aaCompliant');
      expect(result).toHaveProperty('aaaCompliant');
      expect(result).toHaveProperty('textSize');
      expect(result).toHaveProperty('foreground');
      expect(result).toHaveProperty('background');
      expect(result).toHaveProperty('message');
    });

    it('should handle large text differently', () => {
      const normalResult = verifyColorPair('#767676', '#FFFFFF', 'normal');
      const largeResult = verifyColorPair('#767676', '#FFFFFF', 'large');
      
      // Same ratio but different compliance due to text size
      expect(normalResult.ratio).toBe(largeResult.ratio);
      // Large text has lower requirements
      if (normalResult.ratio >= 3.0 && normalResult.ratio < 4.5) {
        expect(normalResult.aaCompliant).toBe(false);
        expect(largeResult.aaCompliant).toBe(true);
      }
    });
  });

  describe('getComplianceLevel', () => {
    it('should return AAA for high contrast normal text', () => {
      const level = getComplianceLevel(7.5, 'normal');
      expect(level).toBe('AAA');
    });

    it('should return AA for medium contrast normal text', () => {
      const level = getComplianceLevel(5.0, 'normal');
      expect(level).toBe('AA');
    });

    it('should return Fail for low contrast', () => {
      const level = getComplianceLevel(3.0, 'normal');
      expect(level).toBe('Fail');
    });

    it('should handle large text thresholds', () => {
      const level = getComplianceLevel(4.0, 'large');
      expect(level).toBe('AA'); // 4.0 meets AA for large text but not AAA
    });
  });

  describe('verifyThemePalette', () => {
    it('should verify light theme palette', () => {
      const lightPalette = {
        primary: {
          main: '#0B4F6C',
          contrastText: '#FFFFFF'
        },
        secondary: {
          main: '#FF7F3F',
          contrastText: '#FFFFFF'
        },
        success: {
          main: '#2E7D32'
        },
        warning: {
          main: '#F59E0B'
        },
        error: {
          main: '#DC2626'
        },
        info: {
          main: '#0288D1'
        },
        background: {
          default: '#F8F9FA',
          paper: '#FFFFFF'
        },
        text: {
          primary: '#1A1E2B',
          secondary: '#6B7280'
        }
      };

      const results = verifyThemePalette(lightPalette);
      expect(results).toBeInstanceOf(Array);
      expect(results.length).toBeGreaterThan(0);
      
      // Check that all results have required properties
      results.forEach(result => {
        expect(result).toHaveProperty('name');
        expect(result).toHaveProperty('ratio');
        expect(result).toHaveProperty('aaCompliant');
      });
    });

    it('should verify dark theme palette', () => {
      const darkPalette = {
        primary: {
          main: '#3A7CA5',
          contrastText: '#FFFFFF'
        },
        secondary: {
          main: '#FF9F6F',
          contrastText: '#000000'
        },
        success: {
          main: '#4CAF50'
        },
        warning: {
          main: '#FBB03B'
        },
        error: {
          main: '#EF4444'
        },
        info: {
          main: '#03A9F4'
        },
        background: {
          default: '#121212',
          paper: '#1E1E1E'
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#B0B0B0'
        }
      };

      const results = verifyThemePalette(darkPalette);
      expect(results).toBeInstanceOf(Array);
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('formatComplianceReport', () => {
    it('should format report with passed and failed tests', () => {
      const results = [
        {
          name: 'Test 1',
          ratio: 7.0,
          aaCompliant: true,
          textSize: 'normal'
        },
        {
          name: 'Test 2',
          ratio: 3.0,
          aaCompliant: false,
          textSize: 'normal'
        }
      ];

      const report = formatComplianceReport(results);
      expect(report).toContain('WCAG 2.1 Level AA Compliance Report');
      expect(report).toContain('Total Tests: 2');
      expect(report).toContain('Passed: 1');
      expect(report).toContain('Failed: 1');
      expect(report).toContain('Test 1');
      expect(report).toContain('Test 2');
    });

    it('should show 100% pass rate when all tests pass', () => {
      const results = [
        {
          name: 'Test 1',
          ratio: 7.0,
          aaCompliant: true,
          textSize: 'normal'
        },
        {
          name: 'Test 2',
          ratio: 5.0,
          aaCompliant: true,
          textSize: 'normal'
        }
      ];

      const report = formatComplianceReport(results);
      expect(report).toContain('Passed: 2 (100.0%)');
      expect(report).toContain('Failed: 0 (0.0%)');
    });
  });

  describe('Real-world theme color tests', () => {
    it('should verify primary color meets AA on white background', () => {
      const ratio = getContrastRatio('#0B4F6C', '#FFFFFF');
      expect(meetsAANormalText(ratio)).toBe(true);
    });

    it('should verify text primary on light background', () => {
      const ratio = getContrastRatio('#1A1E2B', '#F8F9FA');
      expect(meetsAANormalText(ratio)).toBe(true);
    });

    it('should verify text secondary on light background', () => {
      const ratio = getContrastRatio('#6B7280', '#F8F9FA');
      expect(meetsAANormalText(ratio)).toBe(true);
    });

    it('should verify success color on white', () => {
      const ratio = getContrastRatio('#2E7D32', '#FFFFFF');
      expect(meetsAANormalText(ratio)).toBe(true);
    });

    it('should verify error color on white', () => {
      const ratio = getContrastRatio('#DC2626', '#FFFFFF');
      expect(meetsAANormalText(ratio)).toBe(true);
    });

    it('should verify dark theme text on dark background', () => {
      const ratio = getContrastRatio('#FFFFFF', '#121212');
      expect(meetsAANormalText(ratio)).toBe(true);
    });

    it('should verify dark theme secondary text', () => {
      const ratio = getContrastRatio('#B0B0B0', '#121212');
      expect(meetsAANormalText(ratio)).toBe(true);
    });
  });
});
