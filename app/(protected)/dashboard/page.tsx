'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stack,
  Chip,
} from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

interface DashboardStats {
  currentRank?: string | null;
  rrChange?: number | null;
  streak?: number | null;
  sessionsThisWeek?: number | null;
}

interface RecentMatch {
  id: string;
  date: string;
  map?: string | null;
  agentPlayed?: string | null;
  rrChange?: number | null;
  acs?: number | null;
}

interface RRProgressPoint {
  date: string;
  rr: number;
}

interface DashboardData {
  stats?: DashboardStats;
  recentMatches?: RecentMatch[];
  rrProgress?: RRProgressPoint[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/analytics/dashboard')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load dashboard data');
        return res.json();
      })
      .then((json) => {
        setData(json.dashboard);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress sx={{ color: '#ff4655' }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    );
  }

  const stats = data?.stats || {};
  const recentMatches = data?.recentMatches || [];
  const rrProgress = data?.rrProgress || [];
  const rrChange = Number(stats.rrChange || 0);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const statCards = [
    {
      label: 'Current Rank',
      value: stats.currentRank || 'Unranked',
      meta: 'Latest recorded competitive tier',
      accent: '#ff4655',
    },
    {
      label: 'RR Progress',
      value: `${rrChange > 0 ? '+' : ''}${rrChange}`,
      meta: 'Last 30 days',
      accent: rrChange > 0 ? '#46d782' : rrChange < 0 ? '#ff4655' : '#a1a6b3',
    },
    {
      label: 'Training Streak',
      value: `${stats.streak || 0} days`,
      meta: 'Consecutive logged sessions',
      accent: '#24d6b5',
    },
    {
      label: 'Week Sessions',
      value: stats.sessionsThisWeek || 0,
      meta: 'Completed this week',
      accent: '#f4b95b',
    },
  ];

  return (
    <Box sx={{ display: 'grid', gap: 3 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          flexDirection: { xs: 'column', sm: 'row' },
        }}
      >
        <Box>
          <Typography variant="h3">Dashboard</Typography>
          <Typography sx={{ mt: 0.75, color: 'text.secondary' }}>
            Your latest ranked movement, training consistency, and match notes.
          </Typography>
        </Box>
        <Chip
          label={`${recentMatches.length} recent matches`}
          sx={{
            color: 'text.primary',
            backgroundColor: 'rgba(36, 214, 181, 0.12)',
            border: '1px solid rgba(36, 214, 181, 0.22)',
            fontWeight: 750,
          }}
        />
      </Box>

      <Grid container spacing={3}>
        {statCards.map((card) => (
          <Grid item xs={12} sm={6} lg={3} key={card.label}>
            <Card
              sx={{
                height: '100%',
                minHeight: 138,
                position: 'relative',
                overflow: 'hidden',
                backgroundColor: '#15171d',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  inset: '0 auto 0 0',
                  width: 4,
                  backgroundColor: card.accent,
                }}
              />
              <CardContent sx={{ pl: 3.5 }}>
                <Typography
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                  }}
                >
                  {card.label}
                </Typography>
                <Typography variant="h4" sx={{ mt: 1, color: card.accent, fontWeight: 900 }}>
                  {card.value}
                </Typography>
                <Typography sx={{ mt: 1, color: 'text.secondary', fontSize: '0.86rem' }}>
                  {card.meta}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%', backgroundColor: '#15171d' }}>
            <CardContent>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                sx={{ mb: 2 }}
              >
                <Box>
                  <Typography variant="h6" sx={{ color: 'text.primary' }}>
                    Recent Matches
                  </Typography>
                  <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem' }}>
                    Date, map, agent, RR movement, and ACS from your latest ranked logs.
                  </Typography>
                </Box>
              </Stack>
              {recentMatches && recentMatches.length > 0 ? (
                <TableContainer
                  component={Paper}
                  sx={{
                    bgcolor: 'transparent',
                    boxShadow: 'none',
                    border: '1px solid rgba(255, 255, 255, 0.07)',
                    borderRadius: 1.5,
                    overflow: 'hidden',
                  }}
                >
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}>
                        <TableCell>Date</TableCell>
                        <TableCell>Map</TableCell>
                        <TableCell>Agent</TableCell>
                        <TableCell>RR</TableCell>
                        <TableCell>ACS</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recentMatches.map((match) => (
                        <TableRow
                          key={match.id}
                          sx={{
                            '&:last-child td': { borderBottom: 0 },
                            '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.035)' },
                          }}
                        >
                          <TableCell>{formatDate(match.date)}</TableCell>
                          <TableCell>{match.map || '-'}</TableCell>
                          <TableCell>{match.agentPlayed || '-'}</TableCell>
                          <TableCell
                            sx={{
                              color:
                                (match.rrChange ?? 0) > 0
                                  ? '#46d782'
                                  : (match.rrChange ?? 0) < 0
                                    ? '#ff4655'
                                    : 'text.primary',
                              fontWeight: 800,
                            }}
                          >
                            {(match.rrChange ?? 0) > 0 ? '+' : ''}
                            {match.rrChange ?? 0}
                          </TableCell>
                          <TableCell>{match.acs || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
                  No recent matches found.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%', backgroundColor: '#15171d' }}>
            <CardContent>
              <Typography variant="h6" sx={{ color: 'text.primary' }}>
                RR Progression
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem', mb: 2 }}>
                Trendline from your latest ranked entries.
              </Typography>
              {rrProgress && rrProgress.length > 0 ? (
                <Box sx={{ height: 250 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={rrProgress}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2a2e38" vertical={false} />
                      <XAxis
                        dataKey="date"
                        stroke="#a1a6b3"
                        tickFormatter={formatDate}
                        tick={{ fill: '#a1a6b3' }}
                        tickLine={false}
                      />
                      <YAxis
                        stroke="#a1a6b3"
                        tick={{ fill: '#a1a6b3' }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#101116',
                          borderColor: '#2a2e38',
                          color: '#f4f4f5',
                          borderRadius: 8,
                        }}
                        labelFormatter={(val) => formatDate(val as string)}
                      />
                      <Line
                        type="monotone"
                        dataKey="rr"
                        stroke="#ff4655"
                        strokeWidth={2}
                        dot={{ r: 4, fill: '#ff4655', strokeWidth: 0 }}
                        activeDot={{ r: 6, fill: '#ff4655', strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
                  Not enough data for chart.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
