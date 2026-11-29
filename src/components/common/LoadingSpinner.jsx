import { Box, CircularProgress, Typography } from '@mui/material';

const LoadingSpinner = ({ size = 'medium', fullScreen = false, message = '' }) => {
  const sizeMap = {
    small: 24,
    medium: 40,
    large: 60
  };

  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2
      }}
      role="status"
      aria-live="polite"
      aria-label={message || 'Loading'}
    >
      <CircularProgress size={sizeMap[size]} aria-label="Loading indicator" />
      {message && (
        <Typography variant="body2" color="text.secondary" aria-live="polite">
          {message}
        </Typography>
      )}
    </Box>
  );

  if (fullScreen) {
    return (
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
          zIndex: 9999
        }}
      >
        {content}
      </Box>
    );
  }

  return content;
};

export default LoadingSpinner;
