import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';
import { rankedMatchSchema } from '@/src/lib/validation';

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const days = parseInt(searchParams.get('days') || '30');

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const matches = await prisma.rankedMatch.findMany({
      where: {
        userId,
        date: { gte: startDate },
      },
      orderBy: { date: 'desc' },
      take: limit,
    });

    return NextResponse.json({ matches }, { status: 200 });
  } catch (error) {
    console.error('Get ranked matches error:', error);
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

    // Validate input
    const validation = rankedMatchSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const {
      date,
      rank,
      rrChange,
      agentPlayed,
      map,
      acs,
      killsPerRound,
      damagePerRound,
      kastPercent,
      firstBloodPercent,
      headshotPercent,
      mistakesMade,
      keyTakeaways,
      mentalState,
      areasToImprove,
    } = validation.data;

    const match = await prisma.rankedMatch.create({
      data: {
        userId,
        date,
        rank,
        rrChange,
        agentPlayed,
        map,
        acs: acs || null,
        killsPerRound: killsPerRound || null,
        damagePerRound: damagePerRound || null,
        kastPercent: kastPercent || null,
        firstBloodPercent: firstBloodPercent || null,
        headshotPercent: headshotPercent || null,
        mistakesMade: mistakesMade || null,
        keyTakeaways: keyTakeaways || null,
        mentalState: mentalState || null,
        areasToImprove: areasToImprove || null,
      },
    });

    // Update user settings with current rank and RR
    await prisma.userSettings.upsert({
      where: { userId },
      create: {
        userId,
        currentRank: rank,
        currentRR: rrChange,
      },
      update: {
        currentRank: rank,
        currentRR: { increment: rrChange },
      },
    });

    return NextResponse.json({ match }, { status: 201 });
  } catch (error) {
    console.error('Create ranked match error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
