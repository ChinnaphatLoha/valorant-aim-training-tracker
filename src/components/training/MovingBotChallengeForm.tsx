'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardContent,
  CardHeader,
  TextField,
  Button,
  Stack,
  Alert,
  CircularProgress,
  Box,
  Typography,
  MenuItem,
} from '@mui/material';
import { movingBotChallengeSchema, MovingBotChallengeData } from '@/src/lib/validation/schemas';

const WEAPONS = ['Vandal', 'Phantom', 'Marshal', 'Sheriff', 'Operator', 'Classic', 'Ghost'];

interface MovingBotChallengeFormProps {
  trainingDayId: string;
  onSuccess?: () => void;
}

export function MovingBotChallengeForm({ trainingDayId, onSuccess }: MovingBotChallengeFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm<MovingBotChallengeData>({
    resolver: zodResolver(movingBotChallengeSchema),
  });

  const onSubmit = async (data: MovingBotChallengeData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/training/moving-bot-challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          trainingDayId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save moving bot challenge');
      }

      setSuccess(true);
      reset();

      setTimeout(() => {
        setSuccess(false);
        onSuccess?.();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Moving Bots Challenge Attempt" />
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}
            {success && <Alert severity="success">Challenge saved successfully!</Alert>}

            <TextField
              select
              label="Attempt Number"
              {...register('attempt', { valueAsNumber: true })}
              error={!!errors.attempt}
              helperText={errors.attempt?.message}
              fullWidth
            >
              {[1, 2, 3].map((num) => (
                <MenuItem key={num} value={num}>
                  Attempt {num}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Weapon Used"
              {...register('weaponUsed')}
              error={!!errors.weaponUsed}
              helperText={errors.weaponUsed?.message}
              fullWidth
            >
              {WEAPONS.map((weapon) => (
                <MenuItem key={weapon} value={weapon}>
                  {weapon}
                </MenuItem>
              ))}
            </TextField>

            <Box>
              <TextField
                type="number"
                label="Time to Kill 50 Bots (seconds)"
                {...register('timeSeconds', { valueAsNumber: true })}
                error={!!errors.timeSeconds}
                helperText={errors.timeSeconds?.message || 'Enter time in seconds (e.g., 78.4)'}
                fullWidth
                inputProps={{ step: 0.1, min: 0 }}
              />
              <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
                Record your best time. Lower is better!
              </Typography>
            </Box>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={isLoading}
              sx={{ minHeight: 44 }}
            >
              {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Save Attempt'}
            </Button>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
