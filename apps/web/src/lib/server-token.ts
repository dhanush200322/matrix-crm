import { NextResponse, type NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { env } from '@/config/env';

export async function getServerApiToken(req: NextRequest): Promise<string | null> {
  const token = await getToken({ req, secret: env.AUTH_SECRET });
  if (!token || typeof token.apiAccessToken !== 'string' || !token.apiAccessToken) {
    return null;
  }
  return token.apiAccessToken;
}

export function unauthorizedJson(): NextResponse {
  return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
}
