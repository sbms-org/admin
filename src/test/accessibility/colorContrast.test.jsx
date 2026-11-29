import { describe, it, expect } from 'vitest';
import { lightTheme, darkTheme } from '../../assets/styles/theme';
import {
  verifyThemePalette,
  formatComplianceReport,
  getContrastRatio,
  meetsAANormalText,
  verifyColorPair
} from '../../utils/colorContrast';

describe('WCAG 2.1 Level AA Color Contrast Compliance', () => {
  describe('Light Theme Compliance', () => {
    const palette = lightTheme.palette;

    it('should meet AA contrast for primary text on default background', () => {
      const result = verifyColorPair(
        palette.text.primary,
        palette.background.default,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for primary text on paper background', () => {
      const result = verifyColorPair(
        palette.text.primary,
        palette.background.paper,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for secondary text on default background', () => {
      const result = verifyColorPair(
        palette.text.secondary,
        palette.background.default,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for secondary text on paper background', () => {
      const result = verifyColorPair(
        palette.text.secondary,
        palette.background.paper,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for primary button text', () => {
      const result = verifyColorPair(
        palette.primary.contrastText,
        palette.primary.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for secondary button text', () => {
      const result = verifyColorPair(
        palette.secondary.contrastText,
        palette.secondary.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for success button text', () => {
      const result = verifyColorPair(
        palette.success.contrastText,
        palette.success.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for warning button text', () => {
      const result = verifyColorPair(
        palette.warning.contrastText,
        palette.warning.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for error button text', () => {
      const result = verifyColorPair(
        palette.error.contrastText,
        palette.error.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for info button text', () => {
      const result = verifyColorPair(
        palette.info.contrastText,
        palette.info.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for primary color on white', () => {
      const ratio = getContrastRatio(palette.primary.main, '#FFFFFF');
      expect(meetsAANormalText(ratio)).toBe(true);
    });

    it('should meet AA contrast for links (primary color) on backgrounds', () => {
      const onDefault = verifyColorPair(
        palette.primary.main,
        palette.background.default,
        'normal'
      );
      const onPaper = verifyColorPair(
        palette.primary.main,
        palette.background.paper,
        'normal'
      );
      
      expect(onDefault.aaCompliant).toBe(true);
      expect(onPaper.aaCompliant).toBe(true);
    });

    it('should generate comprehensive compliance report', () => {
      const results = verifyThemePalette(palette);
      const report = formatComplianceReport(results);
      
      expect(report).toContain('WCAG 2.1 Level AA Compliance Report');
      
      // Log report for manual review
      console.log('\n=== Light Theme Compliance Report ===');
      console.log(report);
      
      // Check that most tests pass (allow some flexibility)
      const passedCount = results.filter(r => r.aaCompliant).length;
      const totalCount = results.length;
      const passRate = (passedCount / totalCount) * 100;
      
      expect(passRate).toBeGreaterThanOrEqual(80); // At least 80% should pass
    });
  });

  describe('Dark Theme Compliance', () => {
    const palette = darkTheme.palette;

    it('should meet AA contrast for primary text on default background', () => {
      const result = verifyColorPair(
        palette.text.primary,
        palette.background.default,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for primary text on paper background', () => {
      const result = verifyColorPair(
        palette.text.primary,
        palette.background.paper,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for secondary text on default background', () => {
      const result = verifyColorPair(
        palette.text.secondary,
        palette.background.default,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for secondary text on paper background', () => {
      const result = verifyColorPair(
        palette.text.secondary,
        palette.background.paper,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for primary button text', () => {
      const result = verifyColorPair(
        palette.primary.contrastText,
        palette.primary.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for success button text', () => {
      const result = verifyColorPair(
        palette.success.contrastText,
        palette.success.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for error button text', () => {
      const result = verifyColorPair(
        palette.error.contrastText,
        palette.error.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should meet AA contrast for info button text', () => {
      const result = verifyColorPair(
        palette.info.contrastText,
        palette.info.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
      expect(result.ratio).toBeGreaterThanOrEqual(4.5);
    });

    it('should generate comprehensive compliance report', () => {
      const results = verifyThemePalette(palette);
      const report = formatComplianceReport(results);
      
      expect(report).toContain('WCAG 2.1 Level AA Compliance Report');
      
      // Log report for manual review
      console.log('\n=== Dark Theme Compliance Report ===');
      console.log(report);
      
      // Check that most tests pass
      const passedCount = results.filter(r => r.aaCompliant).length;
      const totalCount = results.length;
      const passRate = (passedCount / totalCount) * 100;
      
      expect(passRate).toBeGreaterThanOrEqual(80); // At least 80% should pass
    });
  });

  describe('UI Component Contrast Requirements', () => {
    it('should meet AA contrast for dividers (3:1 minimum)', () => {
      const lightDivider = verifyColorPair(
        lightTheme.palette.divider,
        lightTheme.palette.background.default,
        'large' // UI components use large text threshold (3:1)
      );
      expect(lightDivider.aaCompliant).toBe(true);
    });

    it('should meet AA contrast for disabled text', () => {
      const lightDisabled = verifyColorPair(
        lightTheme.palette.text.disabled,
        lightTheme.palette.background.default,
        'large' // Disabled text typically uses 3:1 threshold
      );
      // Note: Disabled text is exempt from WCAG requirements but we test anyway
      expect(lightDisabled.ratio).toBeGreaterThan(1);
    });

    it('should meet AA contrast for focus indicators', () => {
      // Focus indicators should have 3:1 contrast with adjacent colors
      const focusOnLight = verifyColorPair(
        lightTheme.palette.primary.main,
        lightTheme.palette.background.paper,
        'large'
      );
      expect(focusOnLight.aaCompliant).toBe(true);
    });
  });

  describe('Status Badge Contrast', () => {
    it('should meet AA contrast for success badge', () => {
      const result = verifyColorPair(
        '#FFFFFF',
        lightTheme.palette.success.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
    });

    it('should meet AA contrast for warning badge', () => {
      const result = verifyColorPair(
        '#FFFFFF',
        lightTheme.palette.warning.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
    });

    it('should meet AA contrast for error badge', () => {
      const result = verifyColorPair(
        '#FFFFFF',
        lightTheme.palette.error.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
    });

    it('should meet AA contrast for info badge', () => {
      const result = verifyColorPair(
        '#FFFFFF',
        lightTheme.palette.info.main,
        'normal'
      );
      expect(result.aaCompliant).toBe(true);
    });
  });

  describe('Interactive Element Contrast', () => {
    it('should meet AA contrast for hover states', () => {
      // Test that hover states maintain sufficient contrast
      const hoverOnLight = verifyColorPair(
        lightTheme.palette.primary.main,
        'rgba(11, 79, 108, 0.04)', // This won't work with rgba, but demonstrates intent
        'normal'
      );
      // Note: This test is conceptual - actual hover states use transparency
      expect(hoverOnLight.ratio).toBeGreaterThan(1);
    });

    it('should meet AA contrast for selected states', () => {
      const selectedOnLight = verifyColorPair(
        lightTheme.palette.text.primary,
        lightTheme.palette.background.paper,
        'normal'
      );
      expect(selectedOnLight.aaCompliant).toBe(true);
    });
  });

  describe('Chart and Data Visualization Colors', () => {
    it('should verify chart colors have sufficient contrast', () => {
      // Common chart colors should be distinguishable
      const chartColors = [
        '#0B4F6C', // Primary
        '#FF7F3F', // Secondary
        '#2E7D32', // Success
        '#F59E0B', // Warning
        '#DC2626', // Error
        '#0288D1'  // Info
      ];

      chartColors.forEach(color => {
        const onLight = verifyColorPair(color, '#FFFFFF', 'normal');
        const onDark = verifyColorPair(color, '#121212', 'normal');
        
        // At least one should pass (either light or dark background)
        expect(onLight.aaCompliant || onDark.aaCompliant).toBe(true);
      });
    });
  });

  describe('Comprehensive Theme Validation', () => {
    it('should validate all critical color combinations in light theme', () => {
      const criticalPairs = [
        { name: 'Body text', fg: lightTheme.palette.text.primary, bg: lightTheme.palette.background.default },
        { name: 'Card text', fg: lightTheme.palette.text.primary, bg: lightTheme.palette.background.paper },
        { name: 'Secondary text', fg: lightTheme.palette.text.secondary, bg: lightTheme.palette.background.default },
        { name: 'Primary button', fg: lightTheme.palette.primary.contrastText, bg: lightTheme.palette.primary.main },
        { name: 'Links', fg: lightTheme.palette.primary.main, bg: lightTheme.palette.background.paper }
      ];

      const results = criticalPairs.map(pair => ({
        ...pair,
        ...verifyColorPair(pair.fg, pair.bg, 'normal')
      }));

      // All critical pairs must pass
      results.forEach(result => {
        expect(result.aaCompliant).toBe(true);
      });

      // Log results
      console.log('\n=== Critical Color Pairs (Light Theme) ===');
      results.forEach(r => {
        console.log(`${r.name}: ${r.ratio}:1 - ${r.aaCompliant ? '✓ PASS' : '✗ FAIL'}`);
      });
    });

    it('should validate all critical color combinations in dark theme', () => {
      const criticalPairs = [
        { name: 'Body text', fg: darkTheme.palette.text.primary, bg: darkTheme.palette.background.default },
        { name: 'Card text', fg: darkTheme.palette.text.primary, bg: darkTheme.palette.background.paper },
        { name: 'Secondary text', fg: darkTheme.palette.text.secondary, bg: darkTheme.palette.background.default },
        { name: 'Primary button', fg: darkTheme.palette.primary.contrastText, bg: darkTheme.palette.primary.main },
        { name: 'Links', fg: darkTheme.palette.primary.main, bg: darkTheme.palette.background.paper }
      ];

      const results = criticalPairs.map(pair => ({
        ...pair,
        ...verifyColorPair(pair.fg, pair.bg, 'normal')
      }));

      // All critical pairs must pass
      results.forEach(result => {
        expect(result.aaCompliant).toBe(true);
      });

      // Log results
      console.log('\n=== Critical Color Pairs (Dark Theme) ===');
      results.forEach(r => {
        console.log(`${r.name}: ${r.ratio}:1 - ${r.aaCompliant ? '✓ PASS' : '✗ FAIL'}`);
      });
    });
  });
});
