import { NextResponse, type NextRequest } from 'next/server';
import { callApi } from '@/lib/api-client';

export async function POST(req: NextRequest): Promise<NextResponse> {
  const body = await req.json().catch(() => null);
  const result = await callApi('/auth/forgot-password', { method: 'POST', body });
  return NextResponse.json(result.data, { status: result.status });
}
