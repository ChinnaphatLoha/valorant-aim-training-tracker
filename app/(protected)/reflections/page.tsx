'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Stack,
  Grid,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { reflectionSchema, ReflectionData } from '@/src/lib/validation';

interface Reflection {
  id: string;
  trainingDayId: string;
  whatWentWell?: string | null;
  mistakesNotes?: string | null;
  focusNext?: string | null;
  goalsTomorrow?: string | null;
  createdAt: string;
}

export default function ReflectionsPage() {
  const [trainingDayId, setTrainingDayId] = useState<string | null>(null);
  const [pastReflections, setPastReflections] = useState<Reflection[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ReflectionData>({
    resolver: zodResolver(reflectionSchema),
    defaultValues: {
      whatWentWell: '',
      mistakesNotes: '',
      focusNext: '',
      goalsTomorrow: '',
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const today = new Date().toISOString().split('T')[0];
        const dayRes = await fetch(`/api/training/days?date=${today}&limit=1`);
        if (!dayRes.ok) throw new Error('Failed to fetch training day');
        const dayData = await dayRes.json();

        const currentDayId =
          dayData.data && dayData.data.length > 0 ? (dayData.data[0].id as string) : null;
        setTrainingDayId(currentDayId);

        const refRes = await fetch('/api/reflections');
        if (!refRes.ok) throw new Error('Failed to fetch reflections');
        const refData = await refRes.json();

        const allReflections: Reflection[] = refData.reflections || [];

        if (currentDayId) {
          const todayReflection = allReflections.find((r) => r.trainingDayId === currentDayId);
          if (todayReflection) {
            reset({
              whatWentWell: todayReflection.whatWentWell || '',
              mistakesNotes: todayReflection.mistakesNotes || '',
              focusNext: todayReflection.focusNext || '',
              goalsTomorrow: todayReflection.goalsTomorrow || '',
            });
          }
          setPastReflections(allReflections.filter((r) => r.trainingDayId !== currentDayId));
        } else {
          setPastReflections(allReflections);
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [reset]);

  const onSubmit = async (data: ReflectionData) => {
    if (!trainingDayId) {
      setError('Please create a training session first in the Training Log page.');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch('/api/reflections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, trainingDayId }),
      });

      if (!res.ok) throw new Error('Failed to save reflection');

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress sx={{ color: '#ff4655' }} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h3" sx={{ mb: 4, fontWeight: 'bold' }}>
        Training Reflections
      </Typography>

      {!trainingDayId && !error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          You don&apos;t have a training session today. Please go to the Training Log page to start
          one, or your reflections won&apos;t be saved.
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Reflection saved successfully!
        </Alert>
      )}

      <Card sx={{ mb: 4, bgcolor: '#0F1329', border: '1px solid #27222F' }}>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 3, color: '#E4E4E7', fontWeight: 'bold' }}>
            Today&apos;s Reflection
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  {...register('whatWentWell')}
                  fullWidth
                  multiline
                  rows={4}
                  label="What went well today?"
                  variant="outlined"
                  placeholder="Reflect on what went well during training..."
                  error={!!errors.whatWentWell}
                  helperText={errors.whatWentWell?.message as string}
                  disabled={!trainingDayId}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  {...register('mistakesNotes')}
                  fullWidth
                  multiline
                  rows={4}
                  label="What mistakes did I make?"
                  variant="outlined"
                  placeholder="Note any mistakes or areas that need improvement..."
                  error={!!errors.mistakesNotes}
                  helperText={errors.mistakesNotes?.message as string}
                  disabled={!trainingDayId}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  {...register('focusNext')}
                  fullWidth
                  multiline
                  rows={4}
                  label="What should I focus on next?"
                  variant="outlined"
                  placeholder="Set your focus for your next training session..."
                  error={!!errors.focusNext}
                  helperText={errors.focusNext?.message as string}
                  disabled={!trainingDayId}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  {...register('goalsTomorrow')}
                  fullWidth
                  multiline
                  rows={4}
                  label="Goals for tomorrow"
                  variant="outlined"
                  placeholder="Define specific goals for tomorrow's session..."
                  error={!!errors.goalsTomorrow}
                  helperText={errors.goalsTomorrow?.message as string}
                  disabled={!trainingDayId}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                disabled={!trainingDayId || saving || !isDirty}
                sx={{ bgcolor: '#ff4655', '&:hover': { bgcolor: '#ff3d4d' }, px: 4 }}
              >
                {saving ? <CircularProgress size={24} color="inherit" /> : 'Save Reflection'}
              </Button>
            </Box>
          </form>
        </CardContent>
      </Card>

      <Typography variant="h5" sx={{ mb: 3, color: '#E4E4E7', fontWeight: 'bold' }}>
        Past Reflections
      </Typography>

      {pastReflections.length > 0 ? (
        <Stack spacing={2}>
          {pastReflections.map((ref) => (
            <Accordion
              key={ref.id}
              sx={{
                bgcolor: '#0F1329',
                border: '1px solid #27222F',
                '&:before': { display: 'none' },
              }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: '#E4E4E7' }} />}>
                <Typography sx={{ color: '#E4E4E7', fontWeight: 'bold' }}>
                  {formatDate(ref.createdAt)}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography
                      variant="subtitle2"
                      sx={{ color: '#ff4655', mb: 1, textTransform: 'uppercase' }}
                    >
                      What went well
                    </Typography>
                    <Typography sx={{ color: '#A1A1A9', whiteSpace: 'pre-wrap' }}>
                      {ref.whatWentWell || 'No notes'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography
                      variant="subtitle2"
                      sx={{ color: '#ff4655', mb: 1, textTransform: 'uppercase' }}
                    >
                      Mistakes / Notes
                    </Typography>
                    <Typography sx={{ color: '#A1A1A9', whiteSpace: 'pre-wrap' }}>
                      {ref.mistakesNotes || 'No notes'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography
                      variant="subtitle2"
                      sx={{ color: '#ff4655', mb: 1, textTransform: 'uppercase' }}
                    >
                      Focus Next
                    </Typography>
                    <Typography sx={{ color: '#A1A1A9', whiteSpace: 'pre-wrap' }}>
                      {ref.focusNext || 'No notes'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography
                      variant="subtitle2"
                      sx={{ color: '#ff4655', mb: 1, textTransform: 'uppercase' }}
                    >
                      Goals Tomorrow
                    </Typography>
                    <Typography sx={{ color: '#A1A1A9', whiteSpace: 'pre-wrap' }}>
                      {ref.goalsTomorrow || 'No notes'}
                    </Typography>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>
      ) : (
        <Card sx={{ bgcolor: '#0F1329', border: '1px solid #27222F' }}>
          <CardContent>
            <Typography sx={{ color: '#A1A1A9', textAlign: 'center', py: 3 }}>
              Your previous reflections will be displayed here
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
