import { NextResponse, type NextRequest } from 'next/server';
import { unstable_update } from '@/auth';
import { callApi } from '@/lib/api-client';
import { getServerApiToken, unauthorizedJson } from '@/lib/server-token';

export async function POST(req: NextRequest): Promise<NextResponse> {
  const apiToken = await getServerApiToken(req);
  if (!apiToken) {
    return unauthorizedJson();
  }

  const result = await callApi<{ id: string; status: string }>('/organizations/current/suspend', {
    method: 'POST',
    accessToken: apiToken,
  });

  if (result.ok) {
    await unstable_update({
      activeTenantId: null,
    } as never);
  }

  return NextResponse.json(result.data, { status: result.status });
}
