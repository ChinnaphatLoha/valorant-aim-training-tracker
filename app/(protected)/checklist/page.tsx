'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Stack,
  Typography,
  CircularProgress,
  Alert,
  TextField,
  Button,
  Grid,
  LinearProgress,
  Divider,
} from '@mui/material';

interface ChecklistItem {
  id: string;
  text: string;
  category: string;
}

interface ChecklistCompletion {
  checklistItemId: string;
  completed: boolean;
}

export default function ChecklistPage() {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [completions, setCompletions] = useState<Record<string, boolean>>({});
  const [trainingDayId, setTrainingDayId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New item form
  const [newItemText, setNewItemText] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('mechanics');
  const [addingItem, setAddingItem] = useState(false);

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

        const itemsRes = await fetch('/api/checklist/items');
        if (!itemsRes.ok) throw new Error('Failed to fetch checklist items');
        const itemsData = await itemsRes.json();
        setItems((itemsData.items as ChecklistItem[]) || []);

        if (currentDayId) {
          const compRes = await fetch(`/api/checklist/completions?trainingDayId=${currentDayId}`);
          if (!compRes.ok) throw new Error('Failed to fetch completions');
          const compData = await compRes.json();

          const completionsMap: Record<string, boolean> = {};
          if (compData.completions) {
            (compData.completions as ChecklistCompletion[]).forEach((c) => {
              completionsMap[c.checklistItemId] = c.completed;
            });
          }
          setCompletions(completionsMap);
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleToggle = async (itemId: string, checked: boolean) => {
    if (!trainingDayId) {
      setError('Please create a training session first in the Training Log page.');
      return;
    }

    setCompletions((prev) => ({ ...prev, [itemId]: checked }));

    try {
      const res = await fetch('/api/checklist/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          checklistItemId: itemId,
          trainingDayId,
          completed: checked,
        }),
      });

      if (!res.ok) throw new Error('Failed to save completion status');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setCompletions((prev) => ({ ...prev, [itemId]: !checked }));
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    setAddingItem(true);
    try {
      const res = await fetch('/api/checklist/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newItemText.trim(), category: newItemCategory }),
      });

      if (!res.ok) throw new Error('Failed to add item');

      const data = await res.json();
      setItems((prev) => [...prev, data.item as ChecklistItem]);
      setNewItemText('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setAddingItem(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress sx={{ color: '#ff4655' }} />
      </Box>
    );
  }

  const totalItems = items.length;
  const completedItems = Object.values(completions).filter(Boolean).length;
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const categories = Array.from(new Set(items.map((i) => i.category || 'uncategorized')));

  return (
    <Box>
      <Typography variant="h3" sx={{ mb: 4, fontWeight: 'bold' }}>
        Daily Checklist
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {!trainingDayId && !error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          You don&apos;t have a training session today. Please go to the Training Log page to start
          one, or your progress won&apos;t be saved.
        </Alert>
      )}

      <Card sx={{ mb: 4, bgcolor: '#0F1329', border: '1px solid #27222F' }}>
        <CardContent>
          <Box
            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}
          >
            <Typography variant="h6" sx={{ color: '#E4E4E7' }}>
              Today&apos;s Progress
            </Typography>
            <Typography
              variant="h6"
              sx={{ color: progressPercent === 100 ? '#4ade80' : '#E4E4E7' }}
            >
              {progressPercent}% ({completedItems}/{totalItems})
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progressPercent}
            sx={{
              height: 10,
              borderRadius: 5,
              bgcolor: '#27222F',
              '& .MuiLinearProgress-bar': {
                bgcolor: progressPercent === 100 ? '#4ade80' : '#ff4655',
              },
            }}
          />
        </CardContent>
      </Card>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Card sx={{ bgcolor: '#0F1329', border: '1px solid #27222F' }}>
            <CardContent>
              {categories.map((cat, idx) => (
                <Box key={cat} sx={{ mb: idx < categories.length - 1 ? 4 : 0 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{ color: '#ff4655', fontWeight: 'bold', mb: 2, textTransform: 'uppercase' }}
                  >
                    {cat}
                  </Typography>
                  <Stack spacing={1}>
                    {items
                      .filter((i) => (i.category || 'uncategorized') === cat)
                      .map((item) => (
                        <FormControlLabel
                          key={item.id}
                          control={
                            <Checkbox
                              checked={!!completions[item.id]}
                              onChange={(e) => handleToggle(item.id, e.target.checked)}
                              sx={{ color: '#888', '&.Mui-checked': { color: '#ff4655' } }}
                              disabled={!trainingDayId}
                            />
                          }
                          label={
                            <Typography
                              sx={{
                                color: completions[item.id] ? '#888' : '#E4E4E7',
                                textDecoration: completions[item.id] ? 'line-through' : 'none',
                              }}
                            >
                              {item.text}
                            </Typography>
                          }
                        />
                      ))}
                  </Stack>
                  {idx < categories.length - 1 && (
                    <Divider sx={{ mt: 3, borderColor: '#27222F' }} />
                  )}
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: '#0F1329', border: '1px solid #27222F' }}>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#E4E4E7', mb: 3 }}>
                Add Custom Item
              </Typography>
              <form onSubmit={handleAddItem}>
                <Stack spacing={3}>
                  <TextField
                    label="Item text"
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    fullWidth
                    size="small"
                  />
                  <TextField
                    select
                    label="Category"
                    value={newItemCategory}
                    onChange={(e) => setNewItemCategory(e.target.value)}
                    fullWidth
                    size="small"
                    SelectProps={{ native: true }}
                  >
                    <option value="crosshair">Crosshair</option>
                    <option value="mechanics">Mechanics</option>
                    <option value="utility">Utility</option>
                    <option value="mindset">Mindset</option>
                    <option value="communication">Communication</option>
                    <option value="other">Other</option>
                  </TextField>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={addingItem || !newItemText.trim()}
                    sx={{ bgcolor: '#ff4655', '&:hover': { bgcolor: '#ff3d4d' } }}
                  >
                    {addingItem ? <CircularProgress size={24} /> : 'Add Item'}
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
