import { NextResponse, type NextRequest } from 'next/server';
import type { OrganizationDetail } from '@matrix-crm/types';
import { updateOrganizationSchema } from '@matrix-crm/validation';
import { callApi } from '@/lib/api-client';
import { getServerApiToken, unauthorizedJson } from '@/lib/server-token';

export async function GET(req: NextRequest): Promise<NextResponse> {
  const apiToken = await getServerApiToken(req);
  if (!apiToken) {
    return unauthorizedJson();
  }

  const result = await callApi<OrganizationDetail>('/organizations/current', {
    method: 'GET',
    accessToken: apiToken,
  });
  return NextResponse.json(result.data, { status: result.status });
}

export async function PATCH(req: NextRequest): Promise<NextResponse> {
  const apiToken = await getServerApiToken(req);
  if (!apiToken) {
    return unauthorizedJson();
  }

  const body = await req.json().catch(() => null);
  const parsed = updateOrganizationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        message: parsed.error.issues[0]?.message ?? 'Invalid organization settings payload',
      },
      { status: 400 },
    );
  }

  const result = await callApi('/organizations/current', {
    method: 'PATCH',
    body: parsed.data,
    accessToken: apiToken,
  });
  return NextResponse.json(result.data, { status: result.status });
}
