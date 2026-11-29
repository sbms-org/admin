import { useState, useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import PropTypes from 'prop-types';

/**
 * OptimizedImage Component
 * Simplified for visibility diagnostic
 */
const OptimizedImage = ({
  src,
  alt,
  width,
  height,
  objectFit = 'cover',
  fallbackSrc = '/placeholder-product.png',
  ...props
}) => {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    const newSrc = src || fallbackSrc;
    setCurrentSrc(newSrc);
    setIsLoaded(false);
  }, [src, fallbackSrc]);

  // Check if image is already cached
  useEffect(() => {
    if (imgRef.current && imgRef.current.complete) {
      setIsLoaded(true);
    }
  }, [currentSrc]);

  const handleLoad = () => setIsLoaded(true);
  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    }
  };

  return (
    <Box 
      sx={{ 
        position: 'relative', 
        width: width || '100%', 
        height: height || 'auto', 
        overflow: 'hidden', 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'grey.100',
        flexShrink: 0,
        ...props.sx
      }}
    >
      <img
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        onLoad={handleLoad}
        onError={handleError}
        style={{
          width: '100%',
          height: '100%',
          objectFit: objectFit,
          display: 'block',
          opacity: 1
        }}
      />
      {!isLoaded && (
        <Box 
          sx={{ 
            position: 'absolute', 
            inset: 0, 
            bgcolor: 'grey.200', 
            zIndex: -1 
          }} 
        />
      )}
    </Box>
  );
};

OptimizedImage.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string.isRequired,
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  objectFit: PropTypes.string,
  fallbackSrc: PropTypes.string,
  sx: PropTypes.object
};

export default OptimizedImage;
