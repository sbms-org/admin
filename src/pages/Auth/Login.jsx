import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  Box,
  Card,
  TextField,
  Button,
  Typography,
  FormControlLabel,
  Checkbox,
  Alert,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { login } from '../../store/authSlice';
import { loginSchema } from '../../utils/validators';
import { tokenStorage } from '../../utils/tokenStorage';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const theme = useTheme();
  const { loading, error } = useSelector(state => state.auth);
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [rememberMe, setRememberMe] = useState(false);

  // Check if remember me was previously enabled
  useEffect(() => {
    const wasRemembered = tokenStorage.isRememberMeEnabled();
    setRememberMe(wasRemembered);
  }, []);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data) => {
    try {
      await dispatch(login({
        credentials: {
          email: data.email,
          password: data.password
        },
        rememberMe
      })).unwrap();

      navigate('/');
    } catch (err) {
      // Error handled by Redux
    }
  };

  return (
    <Card
      sx={{
        maxWidth: 400,
        width: '100%',
        p: { xs: 3, sm: 4 },
        mx: { xs: 2, sm: 0 }
      }}
    >
      <Box sx={{ textAlign: 'center', mb: { xs: 2, sm: 3 } }}>
        <Box
          component="img"
          src="/light.svg"
          alt="ServiceBook Logo"
          sx={{
            height: 60,
            width: 'auto',
            mb: 2,
            mx: 'auto',
            display: 'block'
          }}
        />
        <Typography
          variant={isMobile ? 'h5' : 'h4'}
          sx={{ fontWeight: 700, color: 'primary.main' }}
        >
          Admin Portal
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 1 }}
        >
          Sign in to your account
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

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
            />
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Password"
              type="password"
              fullWidth
              margin="normal"
              error={!!errors.password}
              helperText={errors.password?.message}
              autoComplete="current-password"
              size={isMobile ? 'small' : 'medium'}
              disabled={loading || isSubmitting}
            />
          )}
        />

        <FormControlLabel
          control={
            <Checkbox
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              size={isMobile ? 'small' : 'medium'}
              disabled={loading || isSubmitting}
            />
          }
          label={<Typography variant={isMobile ? 'body2' : 'body1'}>Remember me</Typography>}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size={isMobile ? 'medium' : 'large'}
          disabled={loading || isSubmitting}
          sx={{ mt: 2 }}
        >
          {loading || isSubmitting ? 'Signing in...' : 'Sign In'}
        </Button>

        <Button
          fullWidth
          size={isMobile ? 'small' : 'medium'}
          sx={{ mt: 1 }}
          onClick={() => navigate('/auth/forgot-password')}
          disabled={loading || isSubmitting}
          aria-label="Forgot password"
        >
          Forgot Password?
        </Button>
      </form>
    </Card>
  );
};

export default Login;
