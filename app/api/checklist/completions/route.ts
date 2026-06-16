import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const trainingDayId = searchParams.get('trainingDayId');

    if (!trainingDayId) {
      return NextResponse.json({ error: 'trainingDayId is required' }, { status: 400 });
    }

    const completions = await prisma.checklistCompletion.findMany({
      where: {
        userId,
        trainingDayId,
      },
    });

    return NextResponse.json({ completions }, { status: 200 });
  } catch (error) {
    console.error('Get checklist completions error:', error);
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
    const { checklistItemId, trainingDayId, completed } = body;

    if (!checklistItemId || !trainingDayId || completed === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const completion = await prisma.checklistCompletion.upsert({
      where: {
        userId_trainingDayId_checklistItemId: {
          userId,
          trainingDayId,
          checklistItemId,
        },
      },
      create: {
        userId,
        trainingDayId,
        checklistItemId,
        completed,
      },
      update: {
        completed,
      },
    });

    return NextResponse.json({ completion }, { status: 200 });
  } catch (error) {
    console.error('Toggle checklist completion error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
