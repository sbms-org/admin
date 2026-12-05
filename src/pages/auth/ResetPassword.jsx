import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material';
import { authService } from '../../services/auth';

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state || {};
  const [destination, setDestination] = useState(state.destination || '');
  const [challengeId, setChallengeId] = useState(state.challengeId || '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    if (password.length < 12) {
      setError('Password must be at least 12 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await authService.resetPassword({
        destination,
        challengeId,
        code,
        newPassword: password,
      });
      navigate('/auth/login', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Card sx={{ width: '100%', maxWidth: 460 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" fontWeight={700} textAlign="center">
            Choose a new password
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mt: 1, mb: 3 }}>
            Enter the code we sent and a new password of at least 12 characters.
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={submit}>
            <Stack spacing={2}>
              <TextField label="Phone or email" value={destination} onChange={(e) => setDestination(e.target.value)} required fullWidth />
              {!state.challengeId && (
                <TextField label="Reset challenge ID" value={challengeId} onChange={(e) => setChallengeId(e.target.value)} required fullWidth helperText="Copied from the reset message" />
              )}
              <TextField
                label="6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                inputProps={{ inputMode: 'numeric', maxLength: 6 }}
                required
                fullWidth
              />
              <TextField label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required fullWidth />
              <TextField label="Confirm new password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required fullWidth />
              <Button type="submit" variant="contained" size="large" disabled={loading}>
                {loading ? 'Resetting…' : 'Reset password'}
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ResetPassword;
