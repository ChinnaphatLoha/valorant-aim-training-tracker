'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Stack,
  CircularProgress,
  Alert,
  Grid,
} from '@mui/material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

interface RankedMatchPoint {
  date: string;
  rrChange?: number | null;
  acs?: number | null;
  headshotPercent?: number | null;
}

interface RangeBotPoint {
  date: string;
  score?: number | null;
}

export default function AnalyticsPage() {
  const [days, setDays] = useState(30);
  const [matches, setMatches] = useState<RankedMatchPoint[]>([]);
  const [rangeBots, setRangeBots] = useState<RangeBotPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`/api/ranked/matches?days=${days}`).then((res) =>
        res.ok ? res.json() : { matches: [] }
      ),
      fetch(`/api/training/range-bot-challenges?days=${days}`).then((res) =>
        res.ok ? res.json() : { challenges: [] }
      ),
    ])
      .then(([matchesData, rangeData]) => {
        setMatches(matchesData.matches?.reverse() || []); // oldest first for charts
        setRangeBots(rangeData.challenges?.reverse() || []);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [days]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  let cumulativeRR = 0;
  const rrData = matches.map((m) => {
    cumulativeRR += m.rrChange || 0;
    return { ...m, cumulativeRR };
  });

  return (
    <Box sx={{ display: 'grid', gap: 3 }}>
      <Box>
        <Typography variant="h3">Analytics & Insights</Typography>
        <Typography sx={{ mt: 0.75, color: 'text.secondary' }}>
          Compare ranked output and range consistency across the selected period.
        </Typography>
      </Box>

      <Card sx={{ bgcolor: '#15171d', border: '1px solid #2a2e38' }}>
        <CardContent>
          <Stack
            direction="row"
            spacing={1.25}
            alignItems="center"
            useFlexGap
            sx={{ flexWrap: 'wrap' }}
          >
            <Typography variant="h6" sx={{ color: '#f4f4f5' }}>
              Time Period
            </Typography>
            <Button
              variant={days === 7 ? 'contained' : 'outlined'}
              onClick={() => setDays(7)}
              sx={
                days === 7
                  ? { bgcolor: '#ff4655', '&:hover': { bgcolor: '#d73848' } }
                  : { color: '#ff4655', borderColor: '#ff4655' }
              }
            >
              7 Days
            </Button>
            <Button
              variant={days === 14 ? 'contained' : 'outlined'}
              onClick={() => setDays(14)}
              sx={
                days === 14
                  ? { bgcolor: '#ff4655', '&:hover': { bgcolor: '#d73848' } }
                  : { color: '#ff4655', borderColor: '#ff4655' }
              }
            >
              14 Days
            </Button>
            <Button
              variant={days === 30 ? 'contained' : 'outlined'}
              onClick={() => setDays(30)}
              sx={
                days === 30
                  ? { bgcolor: '#ff4655', '&:hover': { bgcolor: '#d73848' } }
                  : { color: '#ff4655', borderColor: '#ff4655' }
              }
            >
              30 Days
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
          <CircularProgress sx={{ color: '#ff4655' }} />
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <Grid container spacing={3}>
          {/* ACS Trend */}
          <Grid item xs={12} md={6}>
            <Card sx={{ bgcolor: '#15171d', border: '1px solid #2a2e38' }}>
              <CardContent>
                <Typography variant="h6" sx={{ color: '#f4f4f5', mb: 2 }}>
                  ACS Trend
                </Typography>
                {matches.filter((m) => m.acs).length > 0 ? (
                  <Box sx={{ height: 250 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={matches.filter((m) => m.acs)}>
                        <defs>
                          <linearGradient id="colorAcs" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ff4655" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#ff4655" stopOpacity={0} />
                          </linearGradient>
                        </defs>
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
                            backgroundColor: '#0b0c10',
                            borderColor: '#2a2e38',
                            color: '#f4f4f5',
                          }}
                          labelFormatter={(val) => formatDate(val as string)}
                        />
                        <Area
                          type="monotone"
                          dataKey="acs"
                          stroke="#ff4655"
                          fillOpacity={1}
                          fill="url(#colorAcs)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Box>
                ) : (
                  <Typography sx={{ color: '#a1a6b3', textAlign: 'center', py: 4 }}>
                    No ACS data available.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Headshot % */}
          <Grid item xs={12} md={6}>
            <Card sx={{ bgcolor: '#15171d', border: '1px solid #2a2e38' }}>
              <CardContent>
                <Typography variant="h6" sx={{ color: '#f4f4f5', mb: 2 }}>
                  Headshot %
                </Typography>
                {matches.filter((m) => m.headshotPercent).length > 0 ? (
                  <Box sx={{ height: 250 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={matches.filter((m) => m.headshotPercent)}>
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
                          domain={[0, 100]}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0b0c10',
                            borderColor: '#2a2e38',
                            color: '#f4f4f5',
                          }}
                          labelFormatter={(val) => formatDate(val as string)}
                        />
                        <Line
                          type="monotone"
                          dataKey="headshotPercent"
                          stroke="#46d782"
                          strokeWidth={2}
                          dot={{ r: 4, fill: '#46d782', strokeWidth: 0 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Box>
                ) : (
                  <Typography sx={{ color: '#a1a6b3', textAlign: 'center', py: 4 }}>
                    No Headshot % data available.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* RR Progress */}
          <Grid item xs={12} md={6}>
            <Card sx={{ bgcolor: '#15171d', border: '1px solid #2a2e38' }}>
              <CardContent>
                <Typography variant="h6" sx={{ color: '#f4f4f5', mb: 2 }}>
                  RR Progress
                </Typography>
                {rrData.length > 0 ? (
                  <Box sx={{ height: 250 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={rrData}>
                        <defs>
                          <linearGradient id="colorRr" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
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
                            backgroundColor: '#0b0c10',
                            borderColor: '#2a2e38',
                            color: '#f4f4f5',
                          }}
                          labelFormatter={(val) => formatDate(val as string)}
                        />
                        <Area
                          type="stepAfter"
                          dataKey="cumulativeRR"
                          stroke="#3b82f6"
                          fillOpacity={1}
                          fill="url(#colorRr)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Box>
                ) : (
                  <Typography sx={{ color: '#a1a6b3', textAlign: 'center', py: 4 }}>
                    No RR data available.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Range Score Progress */}
          <Grid item xs={12} md={6}>
            <Card sx={{ bgcolor: '#15171d', border: '1px solid #2a2e38' }}>
              <CardContent>
                <Typography variant="h6" sx={{ color: '#f4f4f5', mb: 2 }}>
                  Range Score (30-Bot)
                </Typography>
                {rangeBots.length > 0 ? (
                  <Box sx={{ height: 250 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={rangeBots}>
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
                          domain={[0, 30]}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0b0c10',
                            borderColor: '#2a2e38',
                            color: '#f4f4f5',
                          }}
                          labelFormatter={(val) => formatDate(val as string)}
                        />
                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="#f59e0b"
                          strokeWidth={2}
                          dot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Box>
                ) : (
                  <Typography sx={{ color: '#a1a6b3', textAlign: 'center', py: 4 }}>
                    No Range Bot data available.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
