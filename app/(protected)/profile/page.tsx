'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';

interface UserSettings {
  currentRank: string;
  currentRR: number;
  mainAgent?: string | null;
  mainWeapon?: string | null;
  themeMode?: string;
  emailNotifications?: boolean;
}

interface User {
  id: string;
  email: string;
  username?: string | null;
  userSettings?: UserSettings | null;
}

interface DashboardStats {
  currentRank?: string;
  totalDays?: number;
  totalMatches?: number;
  streak?: number;
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form states
  const [username, setUsername] = useState('');
  const [currentRank, setCurrentRank] = useState('');
  const [currentRR, setCurrentRR] = useState('');
  const [mainAgent, setMainAgent] = useState('');
  const [mainWeapon, setMainWeapon] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [meRes, dashRes] = await Promise.all([
          fetch('/api/auth/me'),
          fetch('/api/analytics/dashboard'),
        ]);

        if (meRes.ok) {
          const meData = await meRes.json();
          const fetchedUser: User = meData.user;
          setUser(fetchedUser);
          setUsername(fetchedUser.username || '');

          if (fetchedUser.userSettings) {
            setCurrentRank(fetchedUser.userSettings.currentRank || '');
            setCurrentRR(String(fetchedUser.userSettings.currentRR ?? ''));
            setMainAgent(fetchedUser.userSettings.mainAgent || '');
            setMainWeapon(fetchedUser.userSettings.mainWeapon || '');
          }
        }

        if (dashRes.ok) {
          const dashData = await dashRes.json();
          setStats((dashData.dashboard?.stats as DashboardStats) || null);
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch('/api/user-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentRank: currentRank || 'Unranked',
          currentRR: parseInt(currentRR) || 0,
          mainAgent: mainAgent || null,
          mainWeapon: mainWeapon || null,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update settings');
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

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
        Profile & Settings
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Settings saved successfully!
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left: User Info + Stats */}
        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: '#0F1329', border: '1px solid #27222F', height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, color: '#E4E4E7', fontWeight: 'bold' }}>
                User Information
              </Typography>
              <Box sx={{ display: 'grid', gap: 3 }}>
                <TextField
                  fullWidth
                  label="Email"
                  value={user?.email || ''}
                  disabled
                  variant="outlined"
                />
                <TextField
                  fullWidth
                  label="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  variant="outlined"
                />
              </Box>

              <Divider sx={{ my: 4, borderColor: '#27222F' }} />

              <Typography variant="h6" sx={{ mb: 3, color: '#E4E4E7', fontWeight: 'bold' }}>
                Account Stats
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Box
                    sx={{ p: 2, bgcolor: '#0A0E27', borderRadius: 1, border: '1px solid #27222F' }}
                  >
                    <Typography sx={{ color: '#A1A1A9', fontSize: '0.875rem', mb: 0.5 }}>
                      Current Rank
                    </Typography>
                    <Typography sx={{ color: '#ff4655', fontWeight: 'bold', fontSize: '1.25rem' }}>
                      {stats?.currentRank || currentRank || 'Unranked'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box
                    sx={{ p: 2, bgcolor: '#0A0E27', borderRadius: 1, border: '1px solid #27222F' }}
                  >
                    <Typography sx={{ color: '#A1A1A9', fontSize: '0.875rem', mb: 0.5 }}>
                      Total Training Days
                    </Typography>
                    <Typography sx={{ color: '#E4E4E7', fontWeight: 'bold', fontSize: '1.25rem' }}>
                      {stats?.totalDays ?? 0}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box
                    sx={{ p: 2, bgcolor: '#0A0E27', borderRadius: 1, border: '1px solid #27222F' }}
                  >
                    <Typography sx={{ color: '#A1A1A9', fontSize: '0.875rem', mb: 0.5 }}>
                      Total Matches
                    </Typography>
                    <Typography sx={{ color: '#E4E4E7', fontWeight: 'bold', fontSize: '1.25rem' }}>
                      {stats?.totalMatches ?? 0}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={6}>
                  <Box
                    sx={{ p: 2, bgcolor: '#0A0E27', borderRadius: 1, border: '1px solid #27222F' }}
                  >
                    <Typography sx={{ color: '#A1A1A9', fontSize: '0.875rem', mb: 0.5 }}>
                      Training Streak
                    </Typography>
                    <Typography sx={{ color: '#E4E4E7', fontWeight: 'bold', fontSize: '1.25rem' }}>
                      {stats?.streak ?? 0} Days
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Right: Game Settings */}
        <Grid item xs={12} md={6}>
          <Card sx={{ bgcolor: '#0F1329', border: '1px solid #27222F', height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, color: '#E4E4E7', fontWeight: 'bold' }}>
                Game Settings
              </Typography>
              <Box sx={{ display: 'grid', gap: 3 }}>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Current Rank"
                      value={currentRank}
                      onChange={(e) => setCurrentRank(e.target.value)}
                      placeholder="e.g. Gold 2, Plat 1"
                      variant="outlined"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Current RR"
                      type="number"
                      value={currentRR}
                      onChange={(e) => setCurrentRR(e.target.value)}
                      placeholder="0–100"
                      inputProps={{ min: 0, max: 100 }}
                      variant="outlined"
                    />
                  </Grid>
                </Grid>
                <TextField
                  fullWidth
                  label="Main Agent"
                  value={mainAgent}
                  onChange={(e) => setMainAgent(e.target.value)}
                  placeholder="e.g. Jett, Omen"
                  variant="outlined"
                />
                <TextField
                  fullWidth
                  label="Main Weapon"
                  value={mainWeapon}
                  onChange={(e) => setMainWeapon(e.target.value)}
                  placeholder="e.g. Vandal, Phantom"
                  variant="outlined"
                />
              </Box>

              <Divider sx={{ my: 4, borderColor: '#27222F' }} />

              <Typography variant="h6" sx={{ mb: 3, color: '#E4E4E7', fontWeight: 'bold' }}>
                Preferences
              </Typography>
              <Box sx={{ display: 'grid', gap: 3 }}>
                <TextField
                  fullWidth
                  label="Theme"
                  select
                  defaultValue="dark"
                  SelectProps={{ native: true }}
                >
                  <option value="dark">Dark (Valorant)</option>
                  <option value="light" disabled>
                    Light (Coming Soon)
                  </option>
                </TextField>
              </Box>

              <Box sx={{ mt: 5, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  onClick={handleSave}
                  variant="contained"
                  disabled={saving}
                  sx={{ bgcolor: '#ff4655', '&:hover': { bgcolor: '#ff3d4d' }, px: 4 }}
                >
                  {saving ? <CircularProgress size={24} color="inherit" /> : 'Save Settings'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
