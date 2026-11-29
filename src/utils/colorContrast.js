/**
 * Color Contrast Utility
 * Provides functions to calculate and verify WCAG 2.1 Level AA color contrast compliance
 */

/**
 * Convert hex color to RGB
 * @param {string} hex - Hex color code (e.g., '#FFFFFF' or 'FFFFFF')
 * @returns {Object} RGB values {r, g, b}
 */
export const hexToRgb = (hex) => {
  // Remove # if present
  const cleanHex = hex.replace('#', '');
  
  // Parse hex values
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  
  return { r, g, b };
};

/**
 * Calculate relative luminance of a color
 * Based on WCAG 2.1 formula: https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 * @param {Object} rgb - RGB color values {r, g, b}
 * @returns {number} Relative luminance (0-1)
 */
export const getRelativeLuminance = (rgb) => {
  // Normalize RGB values to 0-1 range
  const rsRGB = rgb.r / 255;
  const gsRGB = rgb.g / 255;
  const bsRGB = rgb.b / 255;
  
  // Apply gamma correction
  const r = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
  const g = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
  const b = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);
  
  // Calculate relative luminance
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/**
 * Calculate contrast ratio between two colors
 * Based on WCAG 2.1 formula: https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio
 * @param {string} color1 - First color (hex)
 * @param {string} color2 - Second color (hex)
 * @returns {number} Contrast ratio (1-21)
 */
export const getContrastRatio = (color1, color2) => {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  
  const lum1 = getRelativeLuminance(rgb1);
  const lum2 = getRelativeLuminance(rgb2);
  
  // Ensure lighter color is in numerator
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  
  // Calculate contrast ratio
  return (lighter + 0.05) / (darker + 0.05);
};

/**
 * WCAG 2.1 Level AA Requirements:
 * - Normal text (< 18pt or < 14pt bold): 4.5:1 minimum
 * - Large text (>= 18pt or >= 14pt bold): 3:1 minimum
 * - UI components and graphical objects: 3:1 minimum
 */

/**
 * Check if contrast ratio meets WCAG 2.1 Level AA for normal text
 * @param {number} ratio - Contrast ratio
 * @returns {boolean} True if compliant
 */
export const meetsAANormalText = (ratio) => {
  return ratio >= 4.5;
};

/**
 * Check if contrast ratio meets WCAG 2.1 Level AA for large text
 * @param {number} ratio - Contrast ratio
 * @returns {boolean} True if compliant
 */
export const meetsAALargeText = (ratio) => {
  return ratio >= 3.0;
};

/**
 * Check if contrast ratio meets WCAG 2.1 Level AA for UI components
 * @param {number} ratio - Contrast ratio
 * @returns {boolean} True if compliant
 */
export const meetsAAUIComponents = (ratio) => {
  return ratio >= 3.0;
};

/**
 * Check if contrast ratio meets WCAG 2.1 Level AAA for normal text
 * @param {number} ratio - Contrast ratio
 * @returns {boolean} True if compliant
 */
export const meetsAAANormalText = (ratio) => {
  return ratio >= 7.0;
};

/**
 * Check if contrast ratio meets WCAG 2.1 Level AAA for large text
 * @param {number} ratio - Contrast ratio
 * @returns {boolean} True if compliant
 */
export const meetsAAALargeText = (ratio) => {
  return ratio >= 4.5;
};

/**
 * Verify color pair compliance
 * @param {string} foreground - Foreground color (hex)
 * @param {string} background - Background color (hex)
 * @param {string} textSize - Text size ('normal' or 'large')
 * @returns {Object} Compliance results
 */
export const verifyColorPair = (foreground, background, textSize = 'normal') => {
  const ratio = getContrastRatio(foreground, background);
  
  const isNormalText = textSize === 'normal';
  const aaCompliant = isNormalText 
    ? meetsAANormalText(ratio) 
    : meetsAALargeText(ratio);
  const aaaCompliant = isNormalText 
    ? meetsAAANormalText(ratio) 
    : meetsAAALargeText(ratio);
  
  return {
    ratio: parseFloat(ratio.toFixed(2)),
    aaCompliant,
    aaaCompliant,
    textSize,
    foreground,
    background,
    message: aaCompliant 
      ? `✓ Passes WCAG 2.1 Level AA (${ratio.toFixed(2)}:1)`
      : `✗ Fails WCAG 2.1 Level AA (${ratio.toFixed(2)}:1, needs ${isNormalText ? '4.5' : '3.0'}:1)`
  };
};

/**
 * Get compliance level for a contrast ratio
 * @param {number} ratio - Contrast ratio
 * @param {string} textSize - Text size ('normal' or 'large')
 * @returns {string} Compliance level ('AAA', 'AA', or 'Fail')
 */
export const getComplianceLevel = (ratio, textSize = 'normal') => {
  const isNormalText = textSize === 'normal';
  
  if (isNormalText) {
    if (meetsAAANormalText(ratio)) return 'AAA';
    if (meetsAANormalText(ratio)) return 'AA';
  } else {
    if (meetsAAALargeText(ratio)) return 'AAA';
    if (meetsAALargeText(ratio)) return 'AA';
  }
  
  return 'Fail';
};

/**
 * Verify theme color palette compliance
 * @param {Object} palette - Theme palette object
 * @returns {Array} Array of compliance results
 */
export const verifyThemePalette = (palette) => {
  const results = [];
  
  // Test primary colors
  results.push({
    name: 'Primary on White',
    ...verifyColorPair(palette.primary.main, '#FFFFFF', 'normal')
  });
  
  results.push({
    name: 'Primary on Background',
    ...verifyColorPair(palette.primary.main, palette.background.default, 'normal')
  });
  
  // Test text colors
  results.push({
    name: 'Primary Text on Background',
    ...verifyColorPair(palette.text.primary, palette.background.default, 'normal')
  });
  
  results.push({
    name: 'Secondary Text on Background',
    ...verifyColorPair(palette.text.secondary, palette.background.default, 'normal')
  });
  
  results.push({
    name: 'Primary Text on Paper',
    ...verifyColorPair(palette.text.primary, palette.background.paper, 'normal')
  });
  
  // Test status colors
  results.push({
    name: 'Success on White',
    ...verifyColorPair(palette.success.main, '#FFFFFF', 'normal')
  });
  
  results.push({
    name: 'Warning on White',
    ...verifyColorPair(palette.warning.main, '#FFFFFF', 'normal')
  });
  
  results.push({
    name: 'Error on White',
    ...verifyColorPair(palette.error.main, '#FFFFFF', 'normal')
  });
  
  results.push({
    name: 'Info on White',
    ...verifyColorPair(palette.info.main, '#FFFFFF', 'normal')
  });
  
  // Test button contrast
  results.push({
    name: 'Primary Button Text',
    ...verifyColorPair(palette.primary.contrastText, palette.primary.main, 'normal')
  });
  
  results.push({
    name: 'Secondary Button Text',
    ...verifyColorPair(palette.secondary.contrastText, palette.secondary.main, 'normal')
  });
  
  return results;
};

/**
 * Format compliance report
 * @param {Array} results - Array of compliance results
 * @returns {string} Formatted report
 */
export const formatComplianceReport = (results) => {
  const passed = results.filter(r => r.aaCompliant).length;
  const failed = results.filter(r => !r.aaCompliant).length;
  
  let report = `\n=== WCAG 2.1 Level AA Compliance Report ===\n\n`;
  report += `Total Tests: ${results.length}\n`;
  report += `Passed: ${passed} (${((passed / results.length) * 100).toFixed(1)}%)\n`;
  report += `Failed: ${failed} (${((failed / results.length) * 100).toFixed(1)}%)\n\n`;
  
  if (failed > 0) {
    report += `Failed Tests:\n`;
    results.filter(r => !r.aaCompliant).forEach(r => {
      report += `  ✗ ${r.name}: ${r.ratio}:1 (needs ${r.textSize === 'normal' ? '4.5' : '3.0'}:1)\n`;
    });
    report += `\n`;
  }
  
  report += `Passed Tests:\n`;
  results.filter(r => r.aaCompliant).forEach(r => {
    const level = getComplianceLevel(r.ratio, r.textSize);
    report += `  ✓ ${r.name}: ${r.ratio}:1 (${level})\n`;
  });
  
  return report;
};
