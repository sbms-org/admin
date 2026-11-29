import { Box, Card, CardContent, Skeleton, Stack } from '@mui/material';

/**
 * Skeleton loader component for displaying loading states
 * Provides different variants for tables, cards, and lists
 */
const SkeletonLoader = ({ variant = 'card', count = 1, ...props }) => {
  const renderSkeleton = () => {
    switch (variant) {
      case 'table':
        return <TableSkeleton count={count} {...props} />;
      case 'card':
        return <CardSkeleton count={count} {...props} />;
      case 'list':
        return <ListSkeleton count={count} {...props} />;
      case 'stats':
        return <StatsSkeleton count={count} {...props} />;
      case 'chart':
        return <ChartSkeleton {...props} />;
      case 'text':
        return <TextSkeleton count={count} {...props} />;
      default:
        return <CardSkeleton count={count} {...props} />;
    }
  };

  return renderSkeleton();
};

/**
 * Table skeleton loader
 * Shows skeleton rows with columns
 */
const TableSkeleton = ({ count = 5, columns = 5 }) => {
  return (
    <Box sx={{ width: '100%' }}>
      {/* Table header */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          p: 2,
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton
            key={`header-${index}`}
            variant="text"
            width={`${100 / columns}%`}
            height={24}
          />
        ))}
      </Box>

      {/* Table rows */}
      {Array.from({ length: count }).map((_, rowIndex) => (
        <Box
          key={`row-${rowIndex}`}
          sx={{
            display: 'flex',
            gap: 2,
            p: 2,
            borderBottom: 1,
            borderColor: 'divider'
          }}
        >
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton
              key={`cell-${rowIndex}-${colIndex}`}
              variant="text"
              width={`${100 / columns}%`}
              height={20}
            />
          ))}
        </Box>
      ))}
    </Box>
  );
};

/**
 * Card skeleton loader
 * Shows skeleton cards with image and text
 */
const CardSkeleton = ({ count = 3, hasImage = true, hasActions = true }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {Array.from({ length: count }).map((_, index) => (
        <Card key={`card-${index}`}>
          <CardContent>
            <Stack spacing={2}>
              {hasImage && (
                <Skeleton
                  variant="rectangular"
                  width="100%"
                  height={200}
                  sx={{ borderRadius: 1 }}
                />
              )}
              <Skeleton variant="text" width="60%" height={32} />
              <Skeleton variant="text" width="100%" height={20} />
              <Skeleton variant="text" width="80%" height={20} />
              {hasActions && (
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  <Skeleton variant="rectangular" width={100} height={36} sx={{ borderRadius: 1 }} />
                  <Skeleton variant="rectangular" width={100} height={36} sx={{ borderRadius: 1 }} />
                </Box>
              )}
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

/**
 * List skeleton loader
 * Shows skeleton list items
 */
const ListSkeleton = ({ count = 5, hasAvatar = true, hasSecondary = true }) => {
  return (
    <Box sx={{ width: '100%' }}>
      {Array.from({ length: count }).map((_, index) => (
        <Box
          key={`list-${index}`}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            p: 2,
            borderBottom: 1,
            borderColor: 'divider'
          }}
        >
          {hasAvatar && (
            <Skeleton variant="circular" width={40} height={40} />
          )}
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="40%" height={24} />
            {hasSecondary && (
              <Skeleton variant="text" width="60%" height={20} />
            )}
          </Box>
          <Skeleton variant="rectangular" width={80} height={32} sx={{ borderRadius: 1 }} />
        </Box>
      ))}
    </Box>
  );
};

/**
 * Stats card skeleton loader
 * Shows skeleton for dashboard stats cards
 */
const StatsSkeleton = ({ count = 4 }) => {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          md: `repeat(${Math.min(count, 4)}, 1fr)`
        },
        gap: 2
      }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <Card key={`stat-${index}`}>
          <CardContent>
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Skeleton variant="text" width="50%" height={20} />
                <Skeleton variant="circular" width={40} height={40} />
              </Box>
              <Skeleton variant="text" width="70%" height={40} />
              <Skeleton variant="text" width="40%" height={20} />
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

/**
 * Chart skeleton loader
 * Shows skeleton for charts
 */
const ChartSkeleton = ({ height = 300 }) => {
  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Skeleton variant="text" width="30%" height={32} />
          <Skeleton
            variant="rectangular"
            width="100%"
            height={height}
            sx={{ borderRadius: 1 }}
          />
        </Stack>
      </CardContent>
    </Card>
  );
};

/**
 * Text skeleton loader
 * Shows skeleton for text content
 */
const TextSkeleton = ({ count = 3, width = '100%' }) => {
  return (
    <Stack spacing={1}>
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton
          key={`text-${index}`}
          variant="text"
          width={index === count - 1 ? '60%' : width}
          height={20}
        />
      ))}
    </Stack>
  );
};

export default SkeletonLoader;
