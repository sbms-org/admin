import PropTypes from 'prop-types';
import {
  Box,
  Typography,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon,
  Cancel as CancelIcon,
  HourglassEmpty as HourglassEmptyIcon
} from '@mui/icons-material';
import { formatDateTime } from '../../utils/formatters';

/**
 * OrderTimeline component displays order status history with timestamps
 * Shows status change events in a vertical timeline
 * 
 * Requirements: US-2.6.2
 */
const OrderTimeline = ({ timeline = [], currentStatus = 'pending' }) => {
  // Define all possible order statuses in sequence
  const orderStatuses = [
    { key: 'pending', label: 'Order Placed' },
    { key: 'confirmed', label: 'Order Confirmed' },
    { key: 'processing', label: 'Processing' },
    { key: 'shipped', label: 'Shipped' },
    { key: 'delivered', label: 'Delivered' }
  ];

  // Check if order is cancelled
  const isCancelled = currentStatus.toLowerCase() === 'cancelled';

  // Find current status index
  const currentStatusIndex = orderStatuses.findIndex(
    status => status.key === currentStatus.toLowerCase()
  );

  // Get timeline event for a specific status
  const getTimelineEvent = (statusKey) => {
    return timeline.find(
      event => event.status?.toLowerCase() === statusKey.toLowerCase()
    );
  };

  // Get step icon based on status
  const getStepIcon = (index, statusKey) => {
    const event = getTimelineEvent(statusKey);
    const isCompleted = index <= currentStatusIndex;
    const isCurrent = index === currentStatusIndex;

    if (isCancelled) {
      return <CancelIcon sx={{ color: 'error.main' }} />;
    }

    if (event) {
      return <CheckCircleIcon sx={{ color: 'success.main' }} />;
    }

    if (isCurrent) {
      return <HourglassEmptyIcon sx={{ color: 'primary.main' }} />;
    }

    if (isCompleted) {
      return <CheckCircleIcon sx={{ color: 'success.main' }} />;
    }

    return <RadioButtonUncheckedIcon sx={{ color: 'text.disabled' }} />;
  };

  // Render cancelled timeline
  if (isCancelled) {
    const cancelEvent = timeline.find(
      event => event.status?.toLowerCase() === 'cancelled'
    );

    return (
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Order Timeline
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', mt: 2 }}>
          <CancelIcon sx={{ color: 'error.main', mr: 2, mt: 0.5 }} />
          <Box>
            <Typography variant="body1" fontWeight={600} color="error.main">
              Order Cancelled
            </Typography>
            {cancelEvent?.timestamp && (
              <Typography variant="body2" color="text.secondary">
                {formatDateTime(cancelEvent.timestamp)}
              </Typography>
            )}
            {cancelEvent?.notes && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Reason: {cancelEvent.notes}
              </Typography>
            )}
          </Box>
        </Box>
      </Paper>
    );
  }

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Order Timeline
      </Typography>

      {timeline.length === 0 ? (
        <Box sx={{ py: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No timeline events available
          </Typography>
        </Box>
      ) : (
        <Stepper
          activeStep={currentStatusIndex}
          orientation="vertical"
          sx={{ mt: 2 }}
        >
          {orderStatuses.map((status, index) => {
            const event = getTimelineEvent(status.key);
            const isCompleted = index <= currentStatusIndex;
            const isCurrent = index === currentStatusIndex;

            return (
              <Step key={status.key} completed={isCompleted && !isCurrent}>
                <StepLabel
                  StepIconComponent={() => getStepIcon(index, status.key)}
                  optional={
                    event?.timestamp && (
                      <Typography variant="caption" color="text.secondary">
                        {formatDateTime(event.timestamp)}
                      </Typography>
                    )
                  }
                >
                  <Typography
                    variant="body1"
                    fontWeight={isCurrent ? 600 : 400}
                    color={isCompleted ? 'text.primary' : 'text.secondary'}
                  >
                    {status.label}
                  </Typography>
                </StepLabel>

                {event && (
                  <StepContent>
                    <Box sx={{ mb: 2 }}>
                      {event.notes && (
                        <Typography variant="body2" color="text.secondary">
                          {event.notes}
                        </Typography>
                      )}
                      {event.updatedBy && (
                        <Typography variant="caption" color="text.secondary">
                          Updated by: {event.updatedBy}
                        </Typography>
                      )}
                      {event.trackingNumber && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                          Tracking: {event.trackingNumber}
                        </Typography>
                      )}
                    </Box>
                  </StepContent>
                )}
              </Step>
            );
          })}
        </Stepper>
      )}
    </Paper>
  );
};

OrderTimeline.propTypes = {
  timeline: PropTypes.arrayOf(
    PropTypes.shape({
      status: PropTypes.string.isRequired,
      timestamp: PropTypes.string.isRequired,
      notes: PropTypes.string,
      updatedBy: PropTypes.string,
      trackingNumber: PropTypes.string
    })
  ),
  currentStatus: PropTypes.string
};

export default OrderTimeline;
