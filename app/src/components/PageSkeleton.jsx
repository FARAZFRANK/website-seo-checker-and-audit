import React from 'react';
import { Box, Grid, Skeleton, Stack } from '@mui/material';

/**
 * Reusable shimmer skeleton loader for Dashboard, Pro Reports, Tables, and Settings.
 */
export default function PageSkeleton({ variant = 'dashboard', cards = 3, rows = 6 }) {
  if (variant === 'cards') {
    return (
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 2.5 }}>
        {Array.from({ length: cards || 4 }).map((_, i) => (
          <Box key={i} className="glass-panel" sx={{ p: 2.5, borderRadius: 'var(--radius)' }}>
            <Skeleton animation="wave" variant="text" width="45%" height={28} sx={{ mb: 1.5 }} />
            <Skeleton animation="wave" variant="rounded" height={42} sx={{ mb: 1.5, borderRadius: 1.5 }} />
            <Skeleton animation="wave" variant="rounded" height={42} sx={{ mb: 1.5, borderRadius: 1.5 }} />
            <Skeleton animation="wave" variant="text" width="70%" height={20} />
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box>
      {variant === 'dashboard' && (
        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          {Array.from({ length: cards }).map((_, i) => (
            <Grid item xs={12} sm={6} md={12 / Math.min(cards, 4)} key={i}>
              <Box className="glass-panel" sx={{ p: 2.25, borderRadius: 'var(--radius)' }}>
                <Skeleton animation="wave" variant="text" width="55%" height={20} sx={{ mb: 1 }} />
                <Skeleton animation="wave" variant="text" width="38%" height={40} />
              </Box>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Toolbar skeleton */}
      <Box
        className="glass-panel"
        sx={{
          p: 2,
          mb: 2.5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          flexWrap: 'wrap',
          borderRadius: 'var(--radius)',
        }}
      >
        <Skeleton animation="wave" variant="rounded" width={260} height={38} sx={{ borderRadius: 1.5 }} />
        <Stack direction="row" spacing={1.25}>
          <Skeleton animation="wave" variant="rounded" width={120} height={38} sx={{ borderRadius: 1.5 }} />
          <Skeleton animation="wave" variant="rounded" width={90} height={38} sx={{ borderRadius: 1.5 }} />
          <Skeleton animation="wave" variant="rounded" width={38} height={38} sx={{ borderRadius: 1.5 }} />
        </Stack>
      </Box>

      {/* Table skeleton */}
      <Box
        className="glass-panel"
        sx={{
          borderRadius: 'var(--radius)',
          overflow: 'hidden',
          border: '1px solid var(--glass-border)',
        }}
      >
        <Box
          sx={{
            px: 2.5,
            py: 2,
            display: 'flex',
            gap: 3,
            borderBottom: '1px solid var(--border)',
            bgcolor: 'color-mix(in oklab, var(--ink) 2%, transparent)',
          }}
        >
          <Skeleton animation="wave" variant="text" width="28%" height={22} />
          <Skeleton animation="wave" variant="text" width="24%" height={22} />
          <Skeleton animation="wave" variant="text" width="12%" height={22} />
          <Skeleton animation="wave" variant="text" width="14%" height={22} />
          <Skeleton animation="wave" variant="text" width="14%" height={22} />
        </Box>

        {Array.from({ length: rows }).map((_, i) => (
          <Box
            key={i}
            sx={{
              px: 2.5,
              py: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              borderBottom: i === rows - 1 ? 0 : '1px solid var(--border)',
            }}
          >
            <Skeleton animation="wave" variant="text" width="28%" height={22} />
            <Skeleton animation="wave" variant="text" width="24%" height={20} />
            <Skeleton animation="wave" variant="rounded" width={54} height={24} sx={{ borderRadius: 1.5 }} />
            <Skeleton animation="wave" variant="text" width="12%" height={20} />
            <Skeleton animation="wave" variant="text" width="12%" height={20} />
          </Box>
        ))}
      </Box>
    </Box>
  );
}
