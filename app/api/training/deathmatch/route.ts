import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { gameNumber, kills, deaths, score, weaponFocus, notes } = body;

    // Validate input
    if (gameNumber === undefined || kills === undefined || deaths === undefined || !score) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create deathmatch game
    const game = await prisma.deathmatchGame.create({
      data: {
        userId,
        gameNumber,
        kills: parseInt(kills),
        deaths: parseInt(deaths),
        score: parseInt(score),
        weaponFocus: weaponFocus || null,
        notes: notes || null,
      },
    });

    return NextResponse.json(game, { status: 201 });
  } catch (error) {
    console.error('Error creating deathmatch game:', error);
    return NextResponse.json({ error: 'Failed to create deathmatch game' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const games = await prisma.deathmatchGame.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(games);
  } catch (error) {
    console.error('Error fetching deathmatch games:', error);
    return NextResponse.json({ error: 'Failed to fetch deathmatch games' }, { status: 500 });
  }
}
