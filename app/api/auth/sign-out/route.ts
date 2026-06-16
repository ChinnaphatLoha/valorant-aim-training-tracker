import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({ message: 'Signed out successfully' }, { status: 200 });

  response.cookies.delete('accessToken');
  response.cookies.delete('refreshToken');

  return response;
}
