import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import type { AuthSessionResponse, AuthTokensResponse } from '@matrix-crm/types';
import { loginSchema } from '@matrix-crm/validation';
import { callApi } from './lib/api-client';
import { env } from './config/env';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      activeTenantId: string | null;
    };
  }

  interface User {
    activeTenantId: string | null;
    apiAccessToken: string;
    apiRefreshToken: string;
    apiAccessExpiresAt: number;
  }
}

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  secret: env.AUTH_SECRET,
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60,
  },
  pages: {
    signIn: '/login',
  },
  providers: [
    ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? [
          Google({
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
            checks: ['pkce', 'state'],
            authorization: {
              params: {
                prompt: 'consent',
                access_type: 'offline',
                response_type: 'code',
              },
            },
          }),
        ]
      : []),
    Credentials({
      name: 'Email and Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const result = await callApi<AuthSessionResponse>('/auth/login', {
          method: 'POST',
          body: parsed.data,
        });

        if (!result.ok || !('user' in result.data)) {
          return null;
        }

        const sessionData = result.data;
        return {
          id: sessionData.user.id,
          email: sessionData.user.email,
          name: sessionData.user.fullName,
          image: sessionData.user.avatarUrl,
          activeTenantId: sessionData.activeTenantId,
          apiAccessToken: sessionData.tokens.accessToken,
          apiRefreshToken: sessionData.tokens.refreshToken,
          apiAccessExpiresAt: Date.now() + sessionData.tokens.expiresInSeconds * 1000,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account, trigger, session }) {
      if (account?.provider === 'google' && account.id_token) {
        const result = await callApi<AuthSessionResponse>('/auth/google/exchange', {
          method: 'POST',
          body: { idToken: account.id_token },
        });
        if (!result.ok || !('user' in result.data)) {
          throw new Error('Failed to authenticate Google identity with API');
        }
        const apiData = result.data;
        token.userId = apiData.user.id;
        token.email = apiData.user.email;
        token.name = apiData.user.fullName;
        token.picture = apiData.user.avatarUrl;
        token.activeTenantId = apiData.activeTenantId;
        token.apiAccessToken = apiData.tokens.accessToken;
        token.apiRefreshToken = apiData.tokens.refreshToken;
        token.apiAccessExpiresAt = Date.now() + apiData.tokens.expiresInSeconds * 1000;
        return token;
      }

      if (user) {
        token.userId = user.id;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
        token.activeTenantId = user.activeTenantId;
        token.apiAccessToken = user.apiAccessToken;
        token.apiRefreshToken = user.apiRefreshToken;
        token.apiAccessExpiresAt = user.apiAccessExpiresAt;
        return token;
      }

      if (trigger === 'update' && session && typeof session === 'object') {
        const updatePayload = session as {
          activeTenantId?: string | null;
          apiAccessToken?: string;
          apiAccessExpiresAt?: number;
        };
        if (updatePayload.activeTenantId !== undefined) {
          token.activeTenantId = updatePayload.activeTenantId;
        }
        if (updatePayload.apiAccessToken) {
          token.apiAccessToken = updatePayload.apiAccessToken;
        }
        if (updatePayload.apiAccessExpiresAt) {
          token.apiAccessExpiresAt = updatePayload.apiAccessExpiresAt;
        }
        return token;
      }

      // Auto-refresh short-lived API JWT using server-side refresh token
      const expiresAt = typeof token.apiAccessExpiresAt === 'number' ? token.apiAccessExpiresAt : 0;
      const refreshToken = typeof token.apiRefreshToken === 'string' ? token.apiRefreshToken : null;
      if (refreshToken && Date.now() > expiresAt - 60_000) {
        const refreshed = await callApi<AuthTokensResponse>('/auth/refresh', {
          method: 'POST',
          body: { refreshToken },
        });
        if (refreshed.ok && 'accessToken' in refreshed.data) {
          token.apiAccessToken = refreshed.data.accessToken;
          token.apiRefreshToken = refreshed.data.refreshToken;
          token.apiAccessExpiresAt = Date.now() + refreshed.data.expiresInSeconds * 1000;
        } else {
          return null;
        }
      }

      if (typeof token.apiAccessToken !== 'string' || !token.apiAccessToken) {
        return null;
      }

      return token;
    },
    async session({ session, token }) {
      if (!token || typeof token.userId !== 'string' || !token.userId) {
        return {
          ...session,
          user: {
            id: '',
            email: '',
            name: null,
            image: null,
            activeTenantId: null,
          },
        };
      }
      // Expose only safe non-secret user/tenant claims to client components
      return {
        ...session,
        user: {
          id: token.userId,
          email: typeof token.email === 'string' ? token.email : '',
          name: typeof token.name === 'string' ? token.name : null,
          image: typeof token.picture === 'string' ? token.picture : null,
          activeTenantId:
            typeof token.activeTenantId === 'string' ? token.activeTenantId : null,
        },
      };
    },
  },
});
