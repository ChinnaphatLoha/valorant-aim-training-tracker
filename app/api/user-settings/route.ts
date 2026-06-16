import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';

export async function PUT(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { currentRank, currentRR, mainAgent, mainWeapon, themeMode, emailNotifications } = body;

    const settings = await prisma.userSettings.upsert({
      where: { userId },
      create: {
        userId,
        currentRank: currentRank ?? 'Unranked',
        currentRR: currentRR ?? 0,
        mainAgent: mainAgent ?? null,
        mainWeapon: mainWeapon ?? null,
        themeMode: themeMode ?? 'dark',
        emailNotifications: emailNotifications ?? true,
      },
      update: {
        ...(currentRank !== undefined && { currentRank }),
        ...(currentRR !== undefined && { currentRR }),
        ...(mainAgent !== undefined && { mainAgent }),
        ...(mainWeapon !== undefined && { mainWeapon }),
        ...(themeMode !== undefined && { themeMode }),
        ...(emailNotifications !== undefined && { emailNotifications }),
      },
    });

    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    console.error('Update user settings error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
