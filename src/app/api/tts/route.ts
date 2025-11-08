import { NextResponse } from 'next/server';

// Server-side TTS has been removed from this project. Keep a small stub route so
// any client calls fail clearly instead of causing typecheck/import errors.
export async function POST() {
  return NextResponse.json(
    { error: 'Server-side TTS is not configured in this build. Server TTS was removed.' },
    { status: 501 }
  );
}
