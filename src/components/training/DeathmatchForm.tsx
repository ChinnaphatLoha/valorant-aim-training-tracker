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
  MenuItem,
} from '@mui/material';
import { deathmatchGameSchema, DeathmatchGameData } from '@/src/lib/validation/schemas';

const WEAPONS = [
  'Vandal',
  'Phantom',
  'Marshal',
  'Sheriff',
  'Operator',
  'Classic',
  'Ghost',
  'Multiple',
];

interface DeathmatchFormProps {
  trainingDayId: string;
  gameNumber: 1 | 2;
  onSuccess?: () => void;
}

export function DeathmatchForm({ trainingDayId, gameNumber, onSuccess }: DeathmatchFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm<DeathmatchGameData>({
    resolver: zodResolver(deathmatchGameSchema),
    defaultValues: { gameNumber },
  });

  const onSubmit = async (data: DeathmatchGameData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/training/deathmatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          trainingDayId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save deathmatch game');
      }

      setSuccess(true);
      reset({ gameNumber });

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
      <CardHeader title={`Deathmatch Game ${gameNumber}`} />
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}
            {success && <Alert severity="success">Game saved successfully!</Alert>}

            <TextField
              type="number"
              label="Kills"
              {...register('kills', { valueAsNumber: true })}
              error={!!errors.kills}
              helperText={errors.kills?.message}
              fullWidth
              inputProps={{ min: 0 }}
            />

            <TextField
              type="number"
              label="Deaths"
              {...register('deaths', { valueAsNumber: true })}
              error={!!errors.deaths}
              helperText={errors.deaths?.message}
              fullWidth
              inputProps={{ min: 0 }}
            />

            <TextField
              type="number"
              label="Score"
              {...register('score', { valueAsNumber: true })}
              error={!!errors.score}
              helperText={errors.score?.message}
              fullWidth
              inputProps={{ min: 0 }}
            />

            <TextField
              select
              label="Weapon Focus"
              {...register('weaponFocus')}
              error={!!errors.weaponFocus}
              helperText={errors.weaponFocus?.message || 'Optional'}
              fullWidth
            >
              <MenuItem value="">
                <em>Select weapon or leave blank</em>
              </MenuItem>
              {WEAPONS.map((weapon) => (
                <MenuItem key={weapon} value={weapon}>
                  {weapon}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Notes"
              {...register('notes')}
              error={!!errors.notes}
              helperText={
                errors.notes?.message || 'Optional - e.g., focused on crosshair placement'
              }
              fullWidth
              multiline
              rows={3}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={isLoading}
              sx={{ minHeight: 44 }}
            >
              {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Save Game'}
            </Button>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
