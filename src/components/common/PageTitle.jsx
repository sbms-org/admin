import { Box, Typography } from '@mui/material';

const PageTitle = ({ title, subtitle, actions }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 3,
        flexWrap: 'wrap',
        gap: 2
      }}
      role="region"
      aria-label="Page header"
    >
      <Box>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontWeight: 600,
            color: 'text.primary',
            mb: subtitle ? 0.5 : 0
          }}
          id="page-title"
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
            id="page-subtitle"
            aria-describedby="page-title"
          >
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && (
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            alignItems: 'center'
          }}
          role="group"
          aria-label="Page actions"
        >
          {actions}
        </Box>
      )}
    </Box>
  );
};

export default PageTitle;
