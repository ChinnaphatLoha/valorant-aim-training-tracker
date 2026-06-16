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
import { rangeBotChallengeSchema, RangeBotChallengeData } from '@/src/lib/validation/schemas';

const WEAPONS = ['Vandal', 'Phantom', 'Marshal', 'Sheriff', 'Operator', 'Classic', 'Ghost'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

interface RangedBotChallengeFormProps {
  trainingDayId: string;
  onSuccess?: () => void;
}

export function RangedBotChallengeForm({ trainingDayId, onSuccess }: RangedBotChallengeFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm<RangeBotChallengeData>({
    resolver: zodResolver(rangeBotChallengeSchema),
  });

  const onSubmit = async (data: RangeBotChallengeData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/training/range-bot-challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          trainingDayId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save range challenge');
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
      <CardHeader title="30-Bot Challenge Attempt" />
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
              label="Difficulty"
              {...register('difficulty')}
              error={!!errors.difficulty}
              helperText={errors.difficulty?.message}
              fullWidth
            >
              {DIFFICULTIES.map((diff) => (
                <MenuItem key={diff} value={diff}>
                  {diff.charAt(0).toUpperCase() + diff.slice(1)}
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
                label="Score (Bots Killed / 30)"
                {...register('score', { valueAsNumber: true })}
                error={!!errors.score}
                helperText={errors.score?.message || 'Enter number of bots killed (0-30)'}
                fullWidth
                inputProps={{ min: 0, max: 30 }}
              />
              <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
                Example: 25/30 - enter 25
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
