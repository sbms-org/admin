import { Chip } from '@mui/material';
import { BOOKING_STATUS_LABELS, ISSUE_STATUS_LABELS } from '../../utils/constants';

const BOOKING_COLORS = {
  requested: 'info',
  offered: 'warning',
  confirmed: 'primary',
  in_progress: 'primary',
  completed: 'success',
  cancelled: 'default',
  declined: 'error',
  expired: 'default',
  no_show: 'error',
};

const ISSUE_COLORS = {
  new: 'info',
  in_review: 'warning',
  waiting_for_user: 'warning',
  escalated: 'error',
  resolved: 'success',
  dismissed: 'default',
  closed: 'default',
  reopened: 'info',
};

const StatusChip = ({ status, kind = 'booking', size = 'small' }) => {
  const labels = kind === 'issue' ? ISSUE_STATUS_LABELS : BOOKING_STATUS_LABELS;
  const colors = kind === 'issue' ? ISSUE_COLORS : BOOKING_COLORS;
  return (
    <Chip
      size={size}
      label={labels[status] || status}
      color={colors[status] || 'default'}
      variant={['completed', 'resolved'].includes(status) ? 'filled' : 'outlined'}
    />
  );
};

export default StatusChip;
