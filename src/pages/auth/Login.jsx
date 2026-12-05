import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { login, switchRole } from '../../store/authSlice';

const CONSOLE_ROLES = ['support_agent', 'administrator'];

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((state) => state.auth);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [roleError, setRoleError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setRoleError('');
    try {
      const user = await dispatch(login({ identifier, password, remember })).unwrap();
      const allowed = (user.roles || []).some((role) => CONSOLE_ROLES.includes(role));
      if (!allowed) {
        await dispatch({ type: 'auth/clearAuth' });
        setRoleError('This console is for support agents and administrators only.');
        return;
      }
      if (!CONSOLE_ROLES.includes(user.active_role)) {
        const consoleRole = user.roles.includes('administrator') ? 'administrator' : 'support_agent';
        await dispatch(switchRole(consoleRole)).unwrap();
      }
      navigate(location.state?.from || '/', { replace: true });
    } catch {
      // login errors are surfaced from auth state
    }
  };

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Card sx={{ width: '100%', maxWidth: 420 }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={1} alignItems="center" sx={{ mb: 3 }}>
            <Box component="img" src="/icon.png" alt="ServiceBook" sx={{ height: 48 }} />
            <Typography variant="h5" fontWeight={700}>ServiceBook administration</Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center">
              Sign in with your support agent or administrator account.
            </Typography>
          </Stack>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {roleError && <Alert severity="warning" sx={{ mb: 2 }}>{roleError}</Alert>}

          <Box component="form" onSubmit={submit}>
            <Stack spacing={2}>
              <TextField
                label="Phone or email"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                autoComplete="username"
                autoFocus
                required
                fullWidth
              />
              <TextField
                label="Password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                fullWidth
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={remember}
                      onChange={(event) => setRemember(event.target.checked)}
                      size="small"
                    />
                  }
                  label={<Typography variant="body2">Keep me signed in</Typography>}
                />
                <Link component={RouterLink} to="/auth/forgot-password" variant="body2">
                  Forgot password?
                </Link>
              </Box>
              <Button type="submit" variant="contained" size="large" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign in'}
              </Button>
            </Stack>
          </Box>

          <Typography variant="caption" color="text.secondary" display="block" textAlign="center" sx={{ mt: 3 }}>
            New support accounts are invited by an administrator. Self-registration is
            not available on this console.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;
