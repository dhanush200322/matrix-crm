import * as crypto from 'node:crypto';
import * as argon2 from 'argon2';
import * as jwt from 'jsonwebtoken';
import { env } from '../config/env';

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const PASSWORD_RESET_TTL_MS = 30 * 60 * 1000;
export const INVITATION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface AccessJwtClaims {
  sub: string;
  sid: string;
  tid: string | null;
}

const JWT_ISSUER = 'matrix-crm-api';
const JWT_AUDIENCE = 'matrix-crm';

function getSigningSecret(): string {
  const secret = env.AUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('AUTH_SECRET must be configured with at least 16 characters');
  }
  return secret;
}

export async function hashPassword(plainPassword: string): Promise<string> {
  return argon2.hash(plainPassword, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });
}

export async function verifyPassword(hash: string, plainPassword: string): Promise<boolean> {
  return argon2.verify(hash, plainPassword);
}

// Precomputed valid Argon2id hash format for constant-time dummy verification on unknown emails
let dummyHashCache: string | null = null;
export async function verifyDummyPassword(plainPassword: string): Promise<void> {
  if (!dummyHashCache) {
    dummyHashCache = await hashPassword('matrix-crm-dummy-timing-guard');
  }
  await verifyPassword(dummyHashCache, plainPassword).catch(() => false);
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function signAccessToken(claims: AccessJwtClaims): string {
  return jwt.sign(claims, getSigningSecret(), {
    algorithm: 'HS256',
    expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });
}

export function verifyAccessToken(token: string): AccessJwtClaims {
  const decoded = jwt.verify(token, getSigningSecret(), {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof decoded.sub !== 'string' ||
    typeof decoded.sid !== 'string'
  ) {
    throw new Error('Invalid access token claims');
  }

  return {
    sub: decoded.sub,
    sid: decoded.sid,
    tid: typeof decoded.tid === 'string' ? decoded.tid : null,
  };
}

export interface EmailVerificationClaims {
  sub: string;
  email: string;
  purpose: 'email_verification';
}

export function signEmailVerificationToken(userId: string, email: string): string {
  const payload: EmailVerificationClaims = {
    sub: userId,
    email: email.toLowerCase(),
    purpose: 'email_verification',
  };
  return jwt.sign(payload, getSigningSecret(), {
    algorithm: 'HS256',
    expiresIn: '24h',
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });
}

export function verifyEmailVerificationToken(token: string): EmailVerificationClaims {
  const decoded = jwt.verify(token, getSigningSecret(), {
    algorithms: ['HS256'],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

  if (
    typeof decoded !== 'object' ||
    decoded === null ||
    typeof decoded.sub !== 'string' ||
    typeof decoded.email !== 'string' ||
    decoded.purpose !== 'email_verification'
  ) {
    throw new Error('Invalid email verification token');
  }

  return {
    sub: decoded.sub,
    email: decoded.email.toLowerCase(),
    purpose: 'email_verification',
  };
}
