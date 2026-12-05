import { Box, Typography } from '@mui/material';
import { Inbox as InboxIcon } from '@mui/icons-material';

const EmptyState = ({ title = 'Nothing here yet', description, action, icon }) => (
  <Box sx={{ py: 8, px: 2, textAlign: 'center' }}>
    <Box sx={{ color: 'text.disabled', mb: 1 }}>
      {icon || <InboxIcon sx={{ fontSize: 48 }} />}
    </Box>
    <Typography variant="h6">{title}</Typography>
    {description && (
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: 420, mx: 'auto' }}>
        {description}
      </Typography>
    )}
    {action && <Box sx={{ mt: 2 }}>{action}</Box>}
  </Box>
);

export default EmptyState;
