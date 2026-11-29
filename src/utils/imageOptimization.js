/**
 * Image Optimization Utilities
 * 
 * Provides utilities for optimizing images in the admin dashboard:
 * - Format recommendations (WebP, AVIF, fallback to JPEG/PNG)
 * - Compression utilities
 * - Responsive image generation
 * - Lazy loading helpers
 */

/**
 * Recommended image formats by use case
 */
export const IMAGE_FORMATS = {
  WEBP: 'webp',
  AVIF: 'avif',
  JPEG: 'jpeg',
  PNG: 'png',
  SVG: 'svg'
};

/**
 * Image quality settings for different use cases
 */
export const QUALITY_PRESETS = {
  HIGH: 90,      // For hero images, featured content
  MEDIUM: 75,    // For product images, thumbnails
  LOW: 60        // For background images, decorative elements
};

/**
 * Responsive image breakpoints
 */
export const IMAGE_BREAKPOINTS = {
  MOBILE: 375,
  TABLET: 768,
  DESKTOP: 1920
};

/**
 * Get recommended format for an image based on browser support
 * @param {string} originalFormat - Original image format
 * @returns {string} Recommended format
 */
export const getRecommendedFormat = (originalFormat) => {
  // Check browser support for modern formats
  const supportsWebP = document.createElement('canvas')
    .toDataURL('image/webp')
    .indexOf('data:image/webp') === 0;
  
  const supportsAVIF = document.createElement('canvas')
    .toDataURL('image/avif')
    .indexOf('data:image/avif') === 0;

  // SVG should remain SVG
  if (originalFormat === IMAGE_FORMATS.SVG) {
    return IMAGE_FORMATS.SVG;
  }

  // Prefer AVIF > WebP > original format
  if (supportsAVIF) {
    return IMAGE_FORMATS.AVIF;
  }
  if (supportsWebP) {
    return IMAGE_FORMATS.WEBP;
  }
  
  return originalFormat;
};

/**
 * Generate srcset for responsive images
 * @param {string} imagePath - Base image path
 * @param {Array<number>} widths - Array of widths to generate
 * @returns {string} srcset string
 */
export const generateSrcSet = (imagePath, widths = [375, 768, 1920]) => {
  const extension = imagePath.split('.').pop();
  const basePath = imagePath.replace(`.${extension}`, '');
  
  return widths
    .map(width => `${basePath}-${width}w.${extension} ${width}w`)
    .join(', ');
};

/**
 * Get optimal image quality based on use case
 * @param {string} useCase - Image use case (hero, thumbnail, background)
 * @returns {number} Quality value (0-100)
 */
export const getOptimalQuality = (useCase) => {
  const qualityMap = {
    hero: QUALITY_PRESETS.HIGH,
    featured: QUALITY_PRESETS.HIGH,
    product: QUALITY_PRESETS.MEDIUM,
    thumbnail: QUALITY_PRESETS.MEDIUM,
    avatar: QUALITY_PRESETS.MEDIUM,
    background: QUALITY_PRESETS.LOW,
    decorative: QUALITY_PRESETS.LOW
  };
  
  return qualityMap[useCase] || QUALITY_PRESETS.MEDIUM;
};

/**
 * Calculate optimal dimensions for an image
 * @param {number} originalWidth - Original image width
 * @param {number} originalHeight - Original image height
 * @param {number} maxWidth - Maximum width
 * @param {number} maxHeight - Maximum height
 * @returns {Object} Optimal dimensions {width, height}
 */
export const calculateOptimalDimensions = (
  originalWidth,
  originalHeight,
  maxWidth,
  maxHeight
) => {
  const aspectRatio = originalWidth / originalHeight;
  
  let width = originalWidth;
  let height = originalHeight;
  
  // Scale down if exceeds max width
  if (width > maxWidth) {
    width = maxWidth;
    height = width / aspectRatio;
  }
  
  // Scale down if exceeds max height
  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspectRatio;
  }
  
  return {
    width: Math.round(width),
    height: Math.round(height)
  };
};

/**
 * Compress image file (client-side)
 * @param {File} file - Image file to compress
 * @param {Object} options - Compression options
 * @returns {Promise<Blob>} Compressed image blob
 */
export const compressImage = async (
  file,
  options = {}
) => {
  const {
    maxWidth = 1920,
    maxHeight = 1080,
    quality = QUALITY_PRESETS.MEDIUM,
    format = 'image/jpeg'
  } = options;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Calculate optimal dimensions
        const dimensions = calculateOptimalDimensions(
          img.width,
          img.height,
          maxWidth,
          maxHeight
        );
        
        canvas.width = dimensions.width;
        canvas.height = dimensions.height;
        
        // Draw and compress
        ctx.drawImage(img, 0, 0, dimensions.width, dimensions.height);
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to compress image'));
            }
          },
          format,
          quality / 100
        );
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target.result;
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

/**
 * Get file size in human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Validate image file
 * @param {File} file - Image file to validate
 * @param {Object} options - Validation options
 * @returns {Object} Validation result {valid, error}
 */
export const validateImage = (file, options = {}) => {
  const {
    maxSize = 5 * 1024 * 1024, // 5MB default
    allowedFormats = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  } = options;
  
  // Check file type
  if (!allowedFormats.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid format. Allowed: ${allowedFormats.join(', ')}`
    };
  }
  
  // Check file size
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File too large. Maximum size: ${formatFileSize(maxSize)}`
    };
  }
  
  return { valid: true, error: null };
};

/**
 * Create a lazy loading observer for images
 * @param {Object} options - IntersectionObserver options
 * @returns {IntersectionObserver} Observer instance
 */
export const createLazyLoadObserver = (options = {}) => {
  const defaultOptions = {
    root: null,
    rootMargin: '50px',
    threshold: 0.01
  };
  
  const observerOptions = { ...defaultOptions, ...options };
  
  return new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        const src = img.dataset.src;
        
        if (src) {
          img.src = src;
          img.removeAttribute('data-src');
          observer.unobserve(img);
        }
      }
    });
  }, observerOptions);
};

/**
 * Preload critical images
 * @param {Array<string>} imageUrls - Array of image URLs to preload
 */
export const preloadImages = (imageUrls) => {
  imageUrls.forEach(url => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = url;
    document.head.appendChild(link);
  });
};

/**
 * Image optimization recommendations
 */
export const OPTIMIZATION_GUIDELINES = {
  formats: {
    photos: 'Use WebP or AVIF with JPEG fallback',
    graphics: 'Use WebP or PNG for transparency',
    icons: 'Use SVG when possible',
    logos: 'Use SVG or PNG with transparency'
  },
  compression: {
    hero: 'High quality (90%) for hero images',
    product: 'Medium quality (75%) for product images',
    thumbnail: 'Medium quality (75%) for thumbnails',
    background: 'Low quality (60%) for backgrounds'
  },
  dimensions: {
    hero: '1920x1080 max',
    product: '800x800 max',
    thumbnail: '300x300 max',
    avatar: '200x200 max'
  },
  fileSize: {
    hero: '< 200KB',
    product: '< 100KB',
    thumbnail: '< 50KB',
    icon: '< 10KB'
  }
};

export default {
  IMAGE_FORMATS,
  QUALITY_PRESETS,
  IMAGE_BREAKPOINTS,
  getRecommendedFormat,
  generateSrcSet,
  getOptimalQuality,
  calculateOptimalDimensions,
  compressImage,
  formatFileSize,
  validateImage,
  createLazyLoadObserver,
  preloadImages,
  OPTIMIZATION_GUIDELINES
};
