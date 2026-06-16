'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/src/lib/auth/context';
import { Container, Box, Typography, Button, Stack, Card, CardContent, Grid } from '@mui/material';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ py: 8, textAlign: 'center' }}>
          <Typography>Loading...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          minHeight: '100dvh',
          py: 8,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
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
        <Typography variant="h1" sx={{ mb: 2, color: 'text.primary', fontWeight: 900 }}>
          Build sharper routines between matches
        </Typography>
        <Typography variant="h5" sx={{ mb: 5, color: 'text.secondary', maxWidth: 680, mx: 'auto' }}>
          Track range work, deathmatch reps, ranked performance, checklists, and reflections in one
          focused workspace.
        </Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
          <Button variant="contained" size="large" onClick={() => router.push('/sign-in')}>
            Sign In
          </Button>
          <Button variant="outlined" size="large" onClick={() => router.push('/sign-up')}>
            Sign Up
          </Button>
        </Stack>

        <Grid container spacing={2.5} sx={{ mt: 7 }}>
          {[
            ['Log', 'Range, moving bots, deathmatch, and ranked entries.'],
            ['Review', 'RR movement, ACS trends, and recent match context.'],
            ['Reset', 'Daily checklist and reflection prompts for the next session.'],
          ].map(([title, copy]) => (
            <Grid item xs={12} sm={4} key={title}>
              <Card sx={{ height: '100%', textAlign: 'left', backgroundColor: '#15171d' }}>
                <CardContent>
                  <Typography sx={{ color: '#ff4655', fontWeight: 900, mb: 1 }}>{title}</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{copy}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Container>
  );
}
