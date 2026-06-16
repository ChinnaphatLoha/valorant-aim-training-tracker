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
  Box,
  Typography,
} from '@mui/material';
import { rankedMatchSchema, RankedMatchData } from '@/src/lib/validation/schemas';

const RANKS = ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant', 'Radiant'];
const AGENTS = [
  'Astra',
  'Brimstone',
  'Cipher',
  'Cypher',
  'Fade',
  'Omen',
  'Sage',
  'Viper',
  'Breach',
  'Killjoy',
  'Raze',
  'Skye',
  'Sova',
  'Yoru',
  'Chamber',
  'KAY/O',
  'Neon',
  'Reyna',
  'Jett',
  'Phoenix',
  'Rein',
  'Iso',
  'Clove',
];
const MAPS = ['Bind', 'Haven', 'Split', 'Ascent', 'Icebox', 'Fracture', 'Lotus', 'Pearl'];

interface RankedMatchFormProps {
  trainingDayId: string;
  onSuccess?: () => void;
}

export function RankedMatchForm({ trainingDayId, onSuccess }: RankedMatchFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm<RankedMatchData>({
    resolver: zodResolver(rankedMatchSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0] as unknown as Date,
    },
  });

  const onSubmit = async (formData: RankedMatchData) => {
    setIsLoading(true);
    setError(null);

    try {
      const data: RankedMatchData = {
        ...formData,
        date: new Date(formData.date),
      };

      const response = await fetch('/api/ranked/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          trainingDayId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save ranked match');
      }

      setSuccess(true);
      reset({
        date: new Date().toISOString().split('T')[0] as unknown as Date,
      });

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
      <CardHeader title="Ranked Match Stats" />
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}
            {success && <Alert severity="success">Match saved successfully!</Alert>}

            {/* Match Info Section */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                Match Information
              </Typography>

              <TextField
                type="date"
                label="Date"
                {...register('date')}
                error={!!errors.date}
                helperText={errors.date?.message as string}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Box>

            <TextField
              select
              label="Rank"
              {...register('rank')}
              error={!!errors.rank}
              helperText={errors.rank?.message as string}
              fullWidth
            >
              {RANKS.map((rank) => (
                <MenuItem key={rank} value={rank}>
                  {rank}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              type="number"
              label="RR Change (+ or -)"
              {...register('rrChange', { valueAsNumber: true })}
              error={!!errors.rrChange}
              helperText={(errors.rrChange?.message as string) || 'e.g., +15 or -10'}
              fullWidth
            />

            <TextField
              select
              label="Agent Played"
              {...register('agentPlayed')}
              error={!!errors.agentPlayed}
              helperText={errors.agentPlayed?.message as string}
              fullWidth
            >
              {AGENTS.map((agent) => (
                <MenuItem key={agent} value={agent}>
                  {agent}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="Map"
              {...register('map')}
              error={!!errors.map}
              helperText={errors.map?.message as string}
              fullWidth
            >
              {MAPS.map((map) => (
                <MenuItem key={map} value={map}>
                  {map}
                </MenuItem>
              ))}
            </TextField>

            {/* Performance Metrics Section */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                Performance Metrics (Optional)
              </Typography>

              <Stack spacing={2}>
                <TextField
                  type="number"
                  label="ACS (Average Combat Score)"
                  {...register('acs', { valueAsNumber: true })}
                  error={!!errors.acs}
                  helperText={errors.acs?.message as string}
                  fullWidth
                  inputProps={{ min: 0 }}
                />

                <TextField
                  type="number"
                  label="Kills Per Round"
                  {...register('killsPerRound', { valueAsNumber: true })}
                  error={!!errors.killsPerRound}
                  helperText={errors.killsPerRound?.message as string}
                  fullWidth
                  inputProps={{ step: 0.1, min: 0 }}
                />

                <TextField
                  type="number"
                  label="Damage Per Round"
                  {...register('damagePerRound', { valueAsNumber: true })}
                  error={!!errors.damagePerRound}
                  helperText={errors.damagePerRound?.message as string}
                  fullWidth
                  inputProps={{ step: 0.1, min: 0 }}
                />

                <TextField
                  type="number"
                  label="KAST % (Kills, Assists, Survival, Trades)"
                  {...register('kastPercent', { valueAsNumber: true })}
                  error={!!errors.kastPercent}
                  helperText={(errors.kastPercent?.message as string) || 'Percentage 0-100'}
                  fullWidth
                  inputProps={{ min: 0, max: 100 }}
                />

                <TextField
                  type="number"
                  label="First Blood %"
                  {...register('firstBloodPercent', { valueAsNumber: true })}
                  error={!!errors.firstBloodPercent}
                  helperText={(errors.firstBloodPercent?.message as string) || 'Percentage 0-100'}
                  fullWidth
                  inputProps={{ min: 0, max: 100 }}
                />

                <TextField
                  type="number"
                  label="Headshot %"
                  {...register('headshotPercent', { valueAsNumber: true })}
                  error={!!errors.headshotPercent}
                  helperText={(errors.headshotPercent?.message as string) || 'Percentage 0-100'}
                  fullWidth
                  inputProps={{ min: 0, max: 100 }}
                />
              </Stack>
            </Box>

            {/* Notes Section */}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                Reflection Notes (Optional)
              </Typography>

              <Stack spacing={2}>
                <TextField
                  label="Mistakes Made"
                  {...register('mistakesMade')}
                  error={!!errors.mistakesMade}
                  helperText={errors.mistakesMade?.message as string}
                  fullWidth
                  multiline
                  rows={2}
                  placeholder="What mistakes did you make?"
                />

                <TextField
                  label="Key Takeaways"
                  {...register('keyTakeaways')}
                  error={!!errors.keyTakeaways}
                  helperText={errors.keyTakeaways?.message as string}
                  fullWidth
                  multiline
                  rows={2}
                  placeholder="What did you learn?"
                />

                <TextField
                  label="Mental State"
                  {...register('mentalState')}
                  error={!!errors.mentalState}
                  helperText={errors.mentalState?.message as string}
                  fullWidth
                  multiline
                  rows={2}
                  placeholder="How did you feel during the match?"
                />

                <TextField
                  label="Areas to Improve"
                  {...register('areasToImprove')}
                  error={!!errors.areasToImprove}
                  helperText={errors.areasToImprove?.message as string}
                  fullWidth
                  multiline
                  rows={2}
                  placeholder="What should you focus on next?"
                />
              </Stack>
            </Box>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={isLoading}
              sx={{ minHeight: 44 }}
            >
              {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Save Match'}
            </Button>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
