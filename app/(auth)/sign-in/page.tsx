'use client';

import { Box, Stack, Typography, Link } from '@mui/material';
import NextLink from 'next/link';
import { SignInForm } from '@/src/components/auth/SignInForm';

export default function SignInPage() {
  return (
    <Box sx={{ width: '100%', maxWidth: 464, mx: 'auto' }}>
      <Stack spacing={3} alignItems="stretch">
        <Box sx={{ textAlign: 'center' }}>
          <Typography
            component="div"
            sx={{
              color: '#ff4655',
              fontSize: '0.78rem',
              fontWeight: 900,
              mb: 2,
              textTransform: 'uppercase',
            }}
          >
            Valorant Aim Training
          </Typography>
          <Typography variant="h2" sx={{ color: 'text.primary' }}>
            Welcome back
          </Typography>
          <Typography sx={{ mt: 1.5, color: 'text.secondary' }}>
            Pick up today&apos;s routine and review your latest performance.
          </Typography>
        </Box>
        <SignInForm />
        <Typography sx={{ textAlign: 'center', color: 'text.secondary' }}>
          Don&apos;t have an account?{' '}
          <Link component={NextLink} href="/sign-up" sx={{ color: '#ff6d78', fontWeight: 800 }}>
            Create one
          </Link>
        </Typography>
      </Stack>
    </Box>
  );
}
