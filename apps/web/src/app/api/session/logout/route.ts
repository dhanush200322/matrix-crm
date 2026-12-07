import { NextResponse, type NextRequest } from 'next/server';
import { signOut } from '@/auth';
import { callApi } from '@/lib/api-client';
import { getServerApiToken } from '@/lib/server-token';

export async function POST(req: NextRequest): Promise<NextResponse> {
  const apiToken = await getServerApiToken(req);
  if (apiToken) {
    await callApi('/auth/logout', { method: 'POST', accessToken: apiToken }).catch(() => null);
  }
  await signOut({ redirect: false });
  const response = NextResponse.json({ ok: true });
  response.cookies.delete('authjs.session-token');
  response.cookies.delete('__Secure-authjs.session-token');
  response.cookies.delete('authjs.callback-url');
  return response;
}
