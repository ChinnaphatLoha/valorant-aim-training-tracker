import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { attempt, weaponUsed, timeSeconds } = body;

    // Validate input
    if (!attempt || !weaponUsed || !timeSeconds) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create moving bot challenge
    const challenge = await prisma.movingBotChallenge.create({
      data: {
        userId,
        attempt,
        weaponUsed,
        timeSeconds: parseFloat(timeSeconds),
      },
    });

    return NextResponse.json(challenge, { status: 201 });
  } catch (error) {
    console.error('Error creating moving bot challenge:', error);
    return NextResponse.json({ error: 'Failed to create moving bot challenge' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const challenges = await prisma.movingBotChallenge.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(challenges);
  } catch (error) {
    console.error('Error fetching moving bot challenges:', error);
    return NextResponse.json({ error: 'Failed to fetch moving bot challenges' }, { status: 500 });
  }
}
