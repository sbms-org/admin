import { Box, Typography, Button, Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ErrorOutline as ErrorOutlineIcon } from '@mui/icons-material';

/**
 * NotFound Component
 * 
 * Displays a 404 error page when users navigate to non-existent routes.
 * Provides a button to navigate back to the dashboard.
 */
const NotFound = () => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/', { replace: true });
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: 3
        }}
      >
        <ErrorOutlineIcon 
          sx={{ 
            fontSize: 120, 
            color: 'error.main',
            opacity: 0.8
          }} 
        />
        
        <Typography 
          variant="h1" 
          sx={{ 
            fontSize: { xs: '4rem', sm: '6rem' },
            fontWeight: 700,
            color: 'text.primary'
          }}
        >
          404
        </Typography>
        
        <Typography 
          variant="h5" 
          color="text.secondary"
          sx={{ mb: 2 }}
        >
          Page Not Found
        </Typography>
        
        <Typography 
          variant="body1" 
          color="text.secondary"
          sx={{ mb: 3 }}
        >
          The page you are looking for doesn't exist or has been moved.
        </Typography>
        
        <Button 
          variant="contained" 
          size="large"
          onClick={handleGoHome}
          sx={{ minWidth: 200 }}
        >
          Go to Dashboard
        </Button>
      </Box>
    </Container>
  );
};

export default NotFound;
