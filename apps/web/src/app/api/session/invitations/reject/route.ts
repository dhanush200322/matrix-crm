import { NextResponse, type NextRequest } from 'next/server';
import { callApi } from '@/lib/api-client';
import { getServerApiToken, unauthorizedJson } from '@/lib/server-token';

export async function POST(req: NextRequest): Promise<NextResponse> {
  const apiToken = await getServerApiToken(req);
  if (!apiToken) {
    return unauthorizedJson();
  }
  const body = await req.json().catch(() => null);
  const result = await callApi('/invitations/reject', {
    method: 'POST',
    body,
    accessToken: apiToken,
  });
  return NextResponse.json(result.data, { status: result.status });
}
