import { NextResponse, type NextRequest } from 'next/server';
import { unstable_update } from '@/auth';
import { callApi } from '@/lib/api-client';
import { getServerApiToken, unauthorizedJson } from '@/lib/server-token';

export async function POST(req: NextRequest): Promise<NextResponse> {
  const apiToken = await getServerApiToken(req);
  if (!apiToken) {
    return unauthorizedJson();
  }
  const body = await req.json().catch(() => null);
  const result = await callApi<{
    tenantId: string;
    roleSlug: string;
    accessToken: string;
    expiresInSeconds: number;
  }>('/invitations/accept', {
    method: 'POST',
    body,
    accessToken: apiToken,
  });

  if (result.ok && 'tenantId' in result.data) {
    await unstable_update({
      activeTenantId: result.data.tenantId,
      apiAccessToken: result.data.accessToken,
      apiAccessExpiresAt: Date.now() + result.data.expiresInSeconds * 1000,
    } as never);
    return NextResponse.json(
      { tenantId: result.data.tenantId, roleSlug: result.data.roleSlug },
      { status: result.status },
    );
  }

  return NextResponse.json(result.data, { status: result.status });
}
