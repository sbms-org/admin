import { lazy, Suspense } from 'react';
import { Box, Skeleton } from '@mui/material';
import PropTypes from 'prop-types';

/**
 * Lazy-loaded ReactQuill Component
 * 
 * This component lazy-loads the ReactQuill rich text editor to reduce initial bundle size.
 * ReactQuill is a heavy library (~200KB) that's only needed on specific pages (CMS).
 * 
 * Benefits:
 * - Reduces initial bundle size by ~200KB
 * - Improves initial page load time
 * - Only loads when needed (CMS pages)
 * 
 * Usage:
 * <LazyReactQuill
 *   value={content}
 *   onChange={handleChange}
 *   placeholder="Enter content..."
 * />
 */

// Lazy load ReactQuill and its CSS
const ReactQuill = lazy(() => 
  import('react-quill').then(module => {
    // Import CSS dynamically
    import('react-quill/dist/quill.snow.css');
    return module;
  })
);

/**
 * Loading Skeleton for ReactQuill
 * Shows a skeleton loader while ReactQuill is being loaded
 */
const QuillSkeleton = () => (
  <Box sx={{ width: '100%' }}>
    <Skeleton variant="rectangular" height={40} sx={{ mb: 1 }} />
    <Skeleton variant="rectangular" height={300} />
  </Box>
);

/**
 * LazyReactQuill Component
 * 
 * @param {Object} props - Component props
 * @param {string} props.value - Editor content value
 * @param {Function} props.onChange - Change handler
 * @param {string} props.placeholder - Placeholder text
 * @param {Object} props.modules - Quill modules configuration
 * @param {Object} props.formats - Quill formats configuration
 */
const LazyReactQuill = ({ 
  value = '', 
  onChange, 
  placeholder = 'Enter content...', 
  modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      [{ align: [] }],
      ['link', 'image'],
      ['clean']
    ]
  }, 
  formats = [
    'header',
    'bold',
    'italic',
    'underline',
    'strike',
    'list',
    'bullet',
    'align',
    'link',
    'image'
  ], 
  ...rest 
}) => {
  return (
    <Suspense fallback={<QuillSkeleton />}>
      <ReactQuill
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        modules={modules}
        formats={formats}
        {...rest}
      />
    </Suspense>
  );
};

LazyReactQuill.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  modules: PropTypes.object,
  formats: PropTypes.array
};

export default LazyReactQuill;
