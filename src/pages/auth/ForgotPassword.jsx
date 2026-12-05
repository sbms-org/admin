import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Link, Stack, TextField, Typography } from '@mui/material';
import { authService } from '../../services/auth';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await authService.forgotPassword(destination);
      navigate('/auth/reset-password', {
        state: { destination, challengeId: result.otp_challenge_id },
      });
    } catch (err) {
      setError(err.message || 'Unable to send a reset code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Card sx={{ width: '100%', maxWidth: 420 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" fontWeight={700} textAlign="center">
            Reset your password
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mt: 1, mb: 3 }}>
            Enter the phone number or email on your account and we will send a 6-digit code.
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={submit}>
            <Stack spacing={2}>
              <TextField
                label="Phone or email"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                required
                fullWidth
                autoFocus
              />
              <Button type="submit" variant="contained" size="large" disabled={loading}>
                {loading ? 'Sending…' : 'Send reset code'}
              </Button>
            </Stack>
          </Box>
          <Typography variant="body2" textAlign="center" sx={{ mt: 2 }}>
            <Link component={RouterLink} to="/auth/login">Back to sign in</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ForgotPassword;
