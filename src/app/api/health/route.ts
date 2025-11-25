import { NextResponse } from 'next/server';

/**
 * Health check endpoint
 * Used by Docker health checks to determine when the app is ready
 */
export async function GET() {
  return NextResponse.json({ status: 'ok' }, { status: 200 });
}

