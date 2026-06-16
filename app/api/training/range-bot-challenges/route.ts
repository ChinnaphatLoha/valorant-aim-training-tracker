import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';
import { rangeBotChallengeSchema } from '@/src/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validate input
    const validation = rangeBotChallengeSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { attempt, difficulty, weaponUsed, score } = validation.data;
    const date = body.date ? new Date(body.date) : new Date();

    // Check for existing challenge at same date/attempt
    const existing = await prisma.rangeBotChallenge.findUnique({
      where: {
        userId_date_attempt: {
          userId,
          date: new Date(date.toDateString()),
          attempt,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Challenge for this date and attempt already exists' },
        { status: 409 }
      );
    }

    const challenge = await prisma.rangeBotChallenge.create({
      data: {
        userId,
        date: new Date(date.toDateString()),
        attempt,
        difficulty,
        weaponUsed,
        score,
      },
    });

    return NextResponse.json({ challenge }, { status: 201 });
  } catch (error) {
    console.error('Create range bot challenge error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30');

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const challenges = await prisma.rangeBotChallenge.findMany({
      where: {
        userId,
        date: { gte: startDate },
      },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json({ challenges }, { status: 200 });
  } catch (error) {
    console.error('Get range challenges error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
