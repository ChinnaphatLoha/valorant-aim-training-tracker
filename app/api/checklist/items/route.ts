import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/src/lib/db/prisma';
import { checklistItemSchema } from '@/src/lib/validation';

const DEFAULT_CHECKLIST_ITEMS = [
  { text: 'Maintained head-level crosshair placement', category: 'crosshair' },
  { text: 'Stopped before shooting', category: 'mechanics' },
  { text: 'Avoided panic spraying', category: 'mechanics' },
  { text: 'Used utility effectively', category: 'utility' },
  { text: 'Reviewed mistakes after playing', category: 'mindset' },
  { text: 'Stayed focused during matches', category: 'mindset' },
];

export async function GET(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let items = await prisma.checklistItem.findMany({
      where: { userId },
      orderBy: [{ isPredefined: 'desc' }, { createdAt: 'asc' }],
    });

    // Auto-seed predefined items if the user has none
    if (items.length === 0) {
      await prisma.checklistItem.createMany({
        data: DEFAULT_CHECKLIST_ITEMS.map((item) => ({
          ...item,
          userId,
          isPredefined: true,
        })),
      });

      items = await prisma.checklistItem.findMany({
        where: { userId },
        orderBy: [{ isPredefined: 'desc' }, { createdAt: 'asc' }],
      });
    }

    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    console.error('Get checklist items error:', error);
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

    const validation = checklistItemSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { text, category } = validation.data;

    const item = await prisma.checklistItem.create({
      data: {
        userId,
        text,
        category: category || null,
        isPredefined: false,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('Create checklist item error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
