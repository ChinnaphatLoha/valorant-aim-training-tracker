import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const limit = parseInt(searchParams.get('limit') || '30');

    const whereClause: { userId: string; date?: { gte: Date; lt: Date } } = { userId };
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      whereClause.date = { gte: startDate, lt: endDate };
    }

    const trainingDays = await prisma.trainingDay.findMany({
      where: whereClause,
      include: {
        trainingSessions: {
          include: {
            rangeBotChallenges: true,
            movingBotChallenges: true,
            deathmatchGames: true,
          },
        },
        reflections: true,
      },
      orderBy: { date: 'desc' },
      take: limit,
    });

    return NextResponse.json({ data: trainingDays }, { status: 200 });
  } catch (error) {
    console.error('Get training days error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { date, notes } = body;

    if (!date) {
      return NextResponse.json({ error: 'Date is required' }, { status: 400 });
    }

    const parsedDate = new Date(date);

    const trainingDay = await prisma.trainingDay.create({
      data: {
        userId,
        date: parsedDate,
        notes: notes || null,
      },
    });

    return NextResponse.json({ trainingDay }, { status: 201 });
  } catch (error) {
    console.error('Create training day error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
