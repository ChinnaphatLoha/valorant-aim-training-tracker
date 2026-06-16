'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Grid,
} from '@mui/material';
import { RangedBotChallengeForm } from '@/src/components/training/RangedBotChallengeForm';
import { MovingBotChallengeForm } from '@/src/components/training/MovingBotChallengeForm';
import { DeathmatchForm } from '@/src/components/training/DeathmatchForm';
import { RankedMatchForm } from '@/src/components/training/RankedMatchForm';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`training-tabpanel-${index}`}
      aria-labelledby={`training-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function TrainingLogPage() {
  const router = useRouter();
  const [tabValue, setTabValue] = useState(0);
  const [trainingDayId, setTrainingDayId] = useState<string | null>(null);
  const [isLoadingDay, setIsLoadingDay] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creatingDay, setCreatingDay] = useState(false);
  const [openNewDay, setOpenNewDay] = useState(false);

  useEffect(() => {
    // Try to get or create today's training day
    const initializeTrainingDay = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];

        // Fetch training days
        const response = await fetch(`/api/training/days?date=${today}`);
        if (!response.ok) throw new Error('Failed to fetch training days');

        const data = await response.json();
        const days = data.data || [];

        if (days.length > 0) {
          setTrainingDayId(days[0].id);
        } else {
          // Prompt to create a new training day
          setOpenNewDay(true);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load training day');
      } finally {
        setIsLoadingDay(false);
      }
    };

    initializeTrainingDay();
  }, []);

  const handleCreateTrainingDay = async () => {
    setCreatingDay(true);
    try {
      const response = await fetch('/api/training/days', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: new Date().toISOString(),
          notes: 'Training day created',
        }),
      });

      if (!response.ok) throw new Error('Failed to create training day');

      const data = await response.json();
      setTrainingDayId(data.id);
      setOpenNewDay(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create training day');
    } finally {
      setCreatingDay(false);
    }
  };

  if (isLoadingDay) {
    return (
      <Box
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'grid', gap: 3 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          flexDirection: { xs: 'column', sm: 'row' },
        }}
      >
        <Box>
          <Typography variant="h3">Training Log</Typography>
          <Typography sx={{ mt: 0.75, color: 'text.secondary' }}>
            Capture today&apos;s aim reps, deathmatch warmups, and ranked results.
          </Typography>
        </Box>
        <Button variant="outlined" onClick={() => router.push('/dashboard')} sx={{ flexShrink: 0 }}>
          Back to Dashboard
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!trainingDayId ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              No training session for today
            </Typography>
            <Button
              variant="contained"
              onClick={() => setOpenNewDay(true)}
              sx={{ bgcolor: '#ff4655', '&:hover': { bgcolor: '#d73848' } }}
            >
              Create Training Session
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card sx={{ mb: 3 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={tabValue}
                onChange={(_, value) => setTabValue(value)}
                aria-label="training types"
                variant="scrollable"
                scrollButtons="auto"
              >
                <Tab label="Range Training" id="training-tab-0" />
                <Tab label="Moving Bots" id="training-tab-1" />
                <Tab label="Deathmatch" id="training-tab-2" />
                <Tab label="Ranked" id="training-tab-3" />
              </Tabs>
            </Box>

            <CardContent>
              <TabPanel value={tabValue} index={0}>
                <Grid container spacing={2}>
                  {[1, 2, 3].map((attempt) => (
                    <Grid item xs={12} sm={6} md={4} key={attempt}>
                      <RangedBotChallengeForm
                        trainingDayId={trainingDayId}
                        onSuccess={() => setTabValue(0)}
                      />
                    </Grid>
                  ))}
                </Grid>
              </TabPanel>

              <TabPanel value={tabValue} index={1}>
                <Grid container spacing={2}>
                  {[1, 2, 3].map((attempt) => (
                    <Grid item xs={12} sm={6} md={4} key={attempt}>
                      <MovingBotChallengeForm
                        trainingDayId={trainingDayId}
                        onSuccess={() => setTabValue(1)}
                      />
                    </Grid>
                  ))}
                </Grid>
              </TabPanel>

              <TabPanel value={tabValue} index={2}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <DeathmatchForm
                      trainingDayId={trainingDayId}
                      gameNumber={1}
                      onSuccess={() => setTabValue(2)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <DeathmatchForm
                      trainingDayId={trainingDayId}
                      gameNumber={2}
                      onSuccess={() => setTabValue(2)}
                    />
                  </Grid>
                </Grid>
              </TabPanel>

              <TabPanel value={tabValue} index={3}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={8}>
                    <RankedMatchForm
                      trainingDayId={trainingDayId}
                      onSuccess={() => setTabValue(3)}
                    />
                  </Grid>
                </Grid>
              </TabPanel>
            </CardContent>
          </Card>
        </>
      )}

      {/* Create Training Day Dialog */}
      <Dialog open={openNewDay} onClose={() => setOpenNewDay(false)}>
        <DialogTitle>Create Training Session</DialogTitle>
        <DialogContent>
          <Typography sx={{ mt: 2 }}>
            Would you like to create a new training session for today?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenNewDay(false)}>Cancel</Button>
          <Button
            onClick={handleCreateTrainingDay}
            variant="contained"
            disabled={creatingDay}
            sx={{ bgcolor: '#ff4655', '&:hover': { bgcolor: '#d73848' } }}
          >
            {creatingDay ? <CircularProgress size={24} /> : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
