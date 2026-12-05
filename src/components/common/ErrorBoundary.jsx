import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import { ErrorOutline as ErrorOutlineIcon, Refresh as RefreshIcon, Home as HomeIcon } from '@mui/icons-material';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(_error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Application Error:', error, errorInfo);
    this.setState({ error });
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  getErrorMessage = () => {
    const { error } = this.state;
    
    if (!error) return 'An unexpected error occurred.';
    
    const message = error.message || '';
    
    if (message.includes('Invalid time value')) {
      return 'Unable to process that date or time. Please review the value and try again.';
    }

    if (message.includes('Failed to fetch') || message.includes('NetworkError')) {
      return 'Unable to connect to the API. Please check your connection and try again.';
    }

    return 'Something went wrong. Please try again.';
  };

  render() {
    if (this.state.hasError) {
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
              gap: 2
            }}
          >
            <ErrorOutlineIcon 
              sx={{ 
                fontSize: 100, 
                color: 'error.main',
                opacity: 0.8
              }} 
            />
            
            <Typography 
              variant="h4" 
              sx={{ 
                fontWeight: 700,
                color: 'text.primary'
              }}
            >
              Oops! Something went wrong
            </Typography>
            
            <Typography 
              variant="body1" 
              color="text.secondary"
              sx={{ mb: 2, maxWidth: 400 }}
            >
              {this.getErrorMessage()}
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 2, mt: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Button 
                variant="contained" 
                color="primary"
                startIcon={<HomeIcon />}
                onClick={this.handleGoHome}
              >
                Go to Dashboard
              </Button>
              
              <Button 
                variant="outlined" 
                startIcon={<RefreshIcon />}
                onClick={this.handleReload}
              >
                Reload Page
              </Button>
            </Box>

            <Typography 
              variant="caption" 
              color="text.secondary"
              sx={{ mt: 4 }}
            >
              If this problem persists, please contact our support team.
            </Typography>
          </Box>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
