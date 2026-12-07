import { z } from 'zod';
import { SYSTEM_ROLE_SLUGS } from '@matrix-crm/types';

export const passwordPolicySchema = z
  .string()
  .min(12, 'Password must be at least 12 characters long')
  .max(128, 'Password must be at most 128 characters long')
  .refine((value) => /[A-Z]/.test(value), 'Password must include an uppercase letter')
  .refine((value) => /[a-z]/.test(value), 'Password must include a lowercase letter')
  .refine((value) => /\d/.test(value), 'Password must include a number');

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  password: passwordPolicySchema,
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(128),
});

export const googleExchangeSchema = z.object({
  idToken: z.string().min(20, 'Google ID token is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(20, 'Refresh token is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(20, 'Reset token is required'),
  newPassword: passwordPolicySchema,
});

export const createOrganizationSchema = z.object({
  name: z.string().trim().min(2, 'Organization name must be at least 2 characters').max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens')
    .optional(),
});

export const updateOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  settings: z.record(z.unknown()).optional(),
});

export const switchOrganizationSchema = z.object({
  tenantId: z.string().uuid('tenantId must be a valid UUID'),
});

export const createInvitationSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  roleSlug: z
    .enum([
      SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
      SYSTEM_ROLE_SLUGS.ORGANIZATION_ADMIN,
      SYSTEM_ROLE_SLUGS.MANAGER,
      SYSTEM_ROLE_SLUGS.MEMBER,
    ])
    .default(SYSTEM_ROLE_SLUGS.MEMBER),
});

export const invitationTokenSchema = z.object({
  token: z.string().min(20, 'Invitation token is required'),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(20, 'Verification token is required'),
});

export const updateMembershipRoleSchema = z.object({
  roleSlug: z.enum([
    SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
    SYSTEM_ROLE_SLUGS.ORGANIZATION_ADMIN,
    SYSTEM_ROLE_SLUGS.MANAGER,
    SYSTEM_ROLE_SLUGS.MEMBER,
  ]),
});
