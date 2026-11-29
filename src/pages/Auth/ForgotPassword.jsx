import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  Alert,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { authService } from '../../services/auth';
import { forgotPasswordSchema } from '../../utils/validators';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: yupResolver(forgotPasswordSchema),
    defaultValues: {
      email: ''
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await authService.forgotPassword(data.email);
      setSuccess(true);
      toast.success('Password reset link sent to your email');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to send reset link. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        px: { xs: 2, sm: 0 }
      }}
    >
      <Card 
        sx={{ 
          maxWidth: 400, 
          width: '100%', 
          p: { xs: 3, sm: 4 }
        }}
      >
        <Box sx={{ textAlign: 'center', mb: { xs: 2, sm: 3 } }}>
          <Typography 
            variant={isMobile ? 'h5' : 'h4'}
            sx={{ fontWeight: 700, color: 'primary.main' }}
          >
            Forgot Password
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ mt: 1 }}
          >
            {success 
              ? 'Check your email for reset instructions'
              : 'Enter your email to reset your password'
            }
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Password reset link has been sent to your email. Please check your inbox.
          </Alert>
        )}

        {!success && (
          <form onSubmit={handleSubmit(onSubmit)}>
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Email"
                  type="email"
                  fullWidth
                  margin="normal"
                  error={!!errors.email}
                  helperText={errors.email?.message}
                  autoComplete="email"
                  size={isMobile ? 'small' : 'medium'}
                  disabled={loading || isSubmitting}
                  autoFocus
                />
              )}
            />
            
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size={isMobile ? 'medium' : 'large'}
              disabled={loading || isSubmitting}
              sx={{ mt: 2 }}
            >
              {loading || isSubmitting ? 'Sending...' : 'Send Reset Link'}
            </Button>
            
            <Button
              fullWidth
              size={isMobile ? 'small' : 'medium'}
              sx={{ mt: 1 }}
              onClick={() => navigate('/auth/login')}
              disabled={loading || isSubmitting}
            >
              Back to Login
            </Button>
          </form>
        )}

        {success && (
          <Button
            fullWidth
            variant="contained"
            size={isMobile ? 'medium' : 'large'}
            onClick={() => navigate('/auth/login')}
            sx={{ mt: 2 }}
          >
            Back to Login
          </Button>
        )}
      </Card>
    </Box>
  );
};

export default ForgotPassword;
