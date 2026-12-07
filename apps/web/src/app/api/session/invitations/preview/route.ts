import { NextResponse, type NextRequest } from 'next/server';
import { callApi } from '@/lib/api-client';

export async function GET(req: NextRequest): Promise<NextResponse> {
  const token = req.nextUrl.searchParams.get('token') ?? '';
  const result = await callApi(`/invitations/preview?token=${encodeURIComponent(token)}`, {
    method: 'GET',
  });
  return NextResponse.json(result.data, { status: result.status });
}
