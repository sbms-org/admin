import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const Forbidden = () => (
  <Box sx={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
    <Typography variant="h2" fontWeight={700}>403</Typography>
    <Typography variant="h6" sx={{ mt: 1 }}>You do not have access to this page</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
      Switch to a role that has the required permission, or contact an administrator.
    </Typography>
    <Button component={RouterLink} to="/" variant="contained">Back to home</Button>
  </Box>
);

export default Forbidden;
