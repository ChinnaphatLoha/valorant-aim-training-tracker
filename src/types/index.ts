export interface User {
  id: string;
  email: string;
  username: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TrainingDay {
  id: string;
  userId: string;
  date: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TrainingSession {
  id: string;
  trainingDayId: string;
  type: 'range' | 'deathmatch' | 'ranked';
  durationMinutes?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RankedMatch {
  id: string;
  userId: string;
  date: Date;
  rank: string;
  rrChange: number;
  agentPlayed: string;
  map: string;
  acs?: number;
  killsPerRound?: number;
  damagePerRound?: number;
  kastPercent?: number;
  firstBloodPercent?: number;
  headshotPercent?: number;
  mistakesMade?: string;
  keyTakeaways?: string;
  mentalState?: string;
  areasToImprove?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RangeStats {
  avgScore: number;
  bestScore: number;
  worstScore: number;
  trend: 'up' | 'down' | 'stable';
}

export interface Reflection {
  id: string;
  userId: string;
  trainingDayId: string;
  whatWentWell?: string;
  mistakesNotes?: string;
  focusNext?: string;
  goalsTomorrow?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardStats {
  currentRank: string;
  currentRR: number;
  trainingStreak: number;
  thisWeekSessions: number;
  bestMetric: {
    name: string;
    value: number | string;
  };
  mostImprovedMetric: {
    name: string;
    value: number | string;
    change: number;
  };
}

export interface AnalyticsTrend {
  date: string;
  acs?: number;
  headshotPercent?: number;
  kastPercent?: number;
  rangeScore?: number;
  rankedGames?: number;
}
