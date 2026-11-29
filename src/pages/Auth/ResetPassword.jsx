import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  useTheme,
  InputAdornment,
  IconButton
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { authService } from '../../services/auth';
import { resetPasswordSchema } from '../../utils/validators';
import toast from 'react-hot-toast';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [token, setToken] = useState(null);

  useEffect(() => {
    // Get token from URL query parameters
    const resetToken = searchParams.get('token');
    if (!resetToken) {
      setError('Invalid or missing reset token. Please request a new password reset link.');
    } else {
      setToken(resetToken);
    }
  }, [searchParams]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: yupResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: ''
    }
  });

  const onSubmit = async (data) => {
    if (!token) {
      setError('Invalid reset token. Please request a new password reset link.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await authService.resetPassword(token, data.password);
      setSuccess(true);
      toast.success('Password reset successful! You can now log in with your new password.');
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/auth/login');
      }, 2000);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to reset password. The link may have expired.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleToggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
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
            Reset Password
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ mt: 1 }}
          >
            {success 
              ? 'Password reset successful!'
              : 'Enter your new password'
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
            Your password has been reset successfully. Redirecting to login...
          </Alert>
        )}

        {!success && token && (
          <form onSubmit={handleSubmit(onSubmit)}>
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="New Password"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  margin="normal"
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  autoComplete="new-password"
                  size={isMobile ? 'small' : 'medium'}
                  disabled={loading || isSubmitting}
                  autoFocus
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleTogglePasswordVisibility}
                          edge="end"
                          disabled={loading || isSubmitting}
                          size={isMobile ? 'small' : 'medium'}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              )}
            />
            
            <Controller
              name="confirmPassword"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Confirm Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  fullWidth
                  margin="normal"
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword?.message}
                  autoComplete="new-password"
                  size={isMobile ? 'small' : 'medium'}
                  disabled={loading || isSubmitting}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleToggleConfirmPasswordVisibility}
                          edge="end"
                          disabled={loading || isSubmitting}
                          size={isMobile ? 'small' : 'medium'}
                        >
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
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
              {loading || isSubmitting ? 'Resetting...' : 'Reset Password'}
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

        {!token && !success && (
          <Button
            fullWidth
            variant="contained"
            size={isMobile ? 'medium' : 'large'}
            onClick={() => navigate('/auth/forgot-password')}
            sx={{ mt: 2 }}
          >
            Request New Reset Link
          </Button>
        )}
      </Card>
    </Box>
  );
};

export default ResetPassword;
