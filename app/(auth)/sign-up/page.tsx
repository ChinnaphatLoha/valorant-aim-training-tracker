'use client';

import { Box, Stack, Typography, Link } from '@mui/material';
import NextLink from 'next/link';
import { SignUpForm } from '@/src/components/auth/SignUpForm';

export default function SignUpPage() {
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
            Create account
          </Typography>
          <Typography sx={{ mt: 1.5, color: 'text.secondary' }}>
            Set up your training journal and start tracking sharper routines.
          </Typography>
        </Box>
        <SignUpForm />
        <Typography sx={{ textAlign: 'center', color: 'text.secondary' }}>
          Already have an account?{' '}
          <Link component={NextLink} href="/sign-in" sx={{ color: '#ff6d78', fontWeight: 800 }}>
            Sign in
          </Link>
        </Typography>
      </Stack>
    </Box>
  );
}
