import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get current user settings
    const userSettings = await prisma.userSettings.findUnique({
      where: { userId },
    });

    // Get recent ranked matches
    const rankedMatches = await prisma.rankedMatch.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 10,
    });

    // Calculate stats
    const totalMatches = await prisma.rankedMatch.count({ where: { userId } });

    const matchesLast7Days = new Date();
    matchesLast7Days.setDate(matchesLast7Days.getDate() - 7);

    const recentMatches = await prisma.rankedMatch.findMany({
      where: {
        userId,
        date: { gte: matchesLast7Days },
      },
    });

    const avgACS =
      recentMatches.length > 0
        ? recentMatches.reduce((sum, m) => sum + (m.acs || 0), 0) / recentMatches.length
        : 0;

    const avgHeadshots =
      recentMatches.length > 0
        ? recentMatches.reduce((sum, m) => sum + (m.headshotPercent || 0), 0) / recentMatches.length
        : 0;

    // Get training streak
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let trainingStreak = 0;
    const checkDate = new Date(today);

    while (true) {
      const dayTraining = await prisma.trainingDay.findFirst({
        where: {
          userId,
          date: {
            gte: checkDate,
            lt: new Date(checkDate.getTime() + 24 * 60 * 60 * 1000),
          },
        },
      });

      if (!dayTraining) break;
      trainingStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Get this week training sessions
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const thisWeekSessions = await prisma.trainingSession.count({
      where: {
        trainingDay: {
          userId,
          date: { gte: weekStart },
        },
      },
    });

    const totalDays = await prisma.trainingDay.count({ where: { userId } });
    const rrChange = recentMatches.reduce((sum, m) => sum + (m.rrChange || 0), 0);

    let cumulativeRR = userSettings?.currentRR || 0;
    const rrProgress = [...rankedMatches].reverse().map((m) => {
      // Very basic approximation for the chart
      cumulativeRR += m.rrChange || 0;
      return { date: m.date, rr: cumulativeRR };
    });

    const dashboard = {
      stats: {
        currentRank: userSettings?.currentRank || 'Unranked',
        currentRR: userSettings?.currentRR || 0,
        rrChange,
        streak: trainingStreak,
        sessionsThisWeek: thisWeekSessions,
        totalMatches,
        totalDays,
        avgACS: Math.round(avgACS),
        avgHeadshots: Math.round(avgHeadshots * 10) / 10,
      },
      recentMatches: rankedMatches.slice(0, 5),
      rrProgress,
    };

    return NextResponse.json({ dashboard }, { status: 200 });
  } catch (error) {
    console.error('Get dashboard error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
