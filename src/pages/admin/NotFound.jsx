import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const NotFound = () => (
  <Box sx={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
    <Typography variant="h2" fontWeight={700}>404</Typography>
    <Typography variant="h6" sx={{ mt: 1 }}>Page not found</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3 }}>
      The page you are looking for does not exist or has moved.
    </Typography>
    <Button component={RouterLink} to="/" variant="contained">Back to home</Button>
  </Box>
);

export default NotFound;
