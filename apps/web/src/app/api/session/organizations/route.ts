import { NextResponse, type NextRequest } from 'next/server';
import type { OrganizationSummary } from '@matrix-crm/types';
import { unstable_update } from '@/auth';
import { callApi } from '@/lib/api-client';
import { getServerApiToken, unauthorizedJson } from '@/lib/server-token';

export async function GET(req: NextRequest): Promise<NextResponse> {
  const apiToken = await getServerApiToken(req);
  if (!apiToken) {
    return unauthorizedJson();
  }
  const result = await callApi<OrganizationSummary[]>('/organizations', {
    method: 'GET',
    accessToken: apiToken,
  });
  return NextResponse.json(result.data, { status: result.status });
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const apiToken = await getServerApiToken(req);
  if (!apiToken) {
    return unauthorizedJson();
  }
  const body = await req.json().catch(() => null);
  const result = await callApi<{
    organization: OrganizationSummary;
    accessToken: string;
    expiresInSeconds: number;
  }>('/organizations', {
    method: 'POST',
    body,
    accessToken: apiToken,
  });

  if (result.ok && 'organization' in result.data) {
    await unstable_update({
      activeTenantId: result.data.organization.id,
      apiAccessToken: result.data.accessToken,
      apiAccessExpiresAt: Date.now() + result.data.expiresInSeconds * 1000,
    } as never);
    return NextResponse.json({ organization: result.data.organization }, { status: result.status });
  }

  return NextResponse.json(result.data, { status: result.status });
}
