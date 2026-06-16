import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';
import { reflectionSchema } from '@/src/lib/validation';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const trainingDayId = searchParams.get('trainingDayId');

    const whereClause: { userId: string; trainingDayId?: string } = { userId };
    if (trainingDayId) {
      whereClause.trainingDayId = trainingDayId;
    }

    const reflections = await prisma.reflection.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ reflections }, { status: 200 });
  } catch (error) {
    console.error('Get reflections error:', error);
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
    const { trainingDayId, whatWentWell, mistakesNotes, focusNext, goalsTomorrow } = body;

    if (!trainingDayId) {
      return NextResponse.json({ error: 'trainingDayId is required' }, { status: 400 });
    }

    // Validate body using schema (excluding trainingDayId)
    const validation = reflectionSchema.safeParse({
      whatWentWell,
      mistakesNotes,
      focusNext,
      goalsTomorrow,
    });
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const reflection = await prisma.reflection.upsert({
      where: {
        userId_trainingDayId: {
          userId,
          trainingDayId,
        },
      },
      create: {
        userId,
        trainingDayId,
        whatWentWell: validation.data.whatWentWell || null,
        mistakesNotes: validation.data.mistakesNotes || null,
        focusNext: validation.data.focusNext || null,
        goalsTomorrow: validation.data.goalsTomorrow || null,
      },
      update: {
        whatWentWell: validation.data.whatWentWell || null,
        mistakesNotes: validation.data.mistakesNotes || null,
        focusNext: validation.data.focusNext || null,
        goalsTomorrow: validation.data.goalsTomorrow || null,
      },
    });

    return NextResponse.json({ reflection }, { status: 200 });
  } catch (error) {
    console.error('Upsert reflection error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
