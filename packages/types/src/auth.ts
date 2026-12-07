export const SYSTEM_ROLE_SLUGS = {
  SUPER_ADMIN: 'super_admin',
  ORGANIZATION_ADMIN: 'organization_admin',
  MANAGER: 'manager',
  MEMBER: 'member',
} as const;

export type SystemRoleSlug = (typeof SYSTEM_ROLE_SLUGS)[keyof typeof SYSTEM_ROLE_SLUGS];

export const PERMISSION_KEYS = {
  ORGANIZATION_READ: 'organization.read',
  ORGANIZATION_UPDATE: 'organization.update',
  ORGANIZATION_MANAGE_SETTINGS: 'organization.manage_settings',
  ORGANIZATION_SUSPEND: 'organization.suspend',
  MEMBERSHIPS_READ: 'memberships.read',
  MEMBERSHIPS_UPDATE_ROLE: 'memberships.update_role',
  MEMBERSHIPS_SUSPEND: 'memberships.suspend',
  INVITATIONS_CREATE: 'invitations.create',
  INVITATIONS_READ: 'invitations.read',
  INVITATIONS_REVOKE: 'invitations.revoke',
  ROLES_READ: 'roles.read',
  ROLES_MANAGE: 'roles.manage',
  AUDIT_LOGS_READ: 'audit_logs.read',
} as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[keyof typeof PERMISSION_KEYS];

export interface SystemRoleDefinition {
  name: string;
  slug: SystemRoleSlug;
  description: string;
  permissions: PermissionKey[];
}

export const SYSTEM_ROLE_DEFINITIONS: readonly SystemRoleDefinition[] = [
  {
    name: 'Super Admin',
    slug: SYSTEM_ROLE_SLUGS.SUPER_ADMIN,
    description: 'Full organization and security administration access',
    permissions: Object.values(PERMISSION_KEYS),
  },
  {
    name: 'Organization Admin',
    slug: SYSTEM_ROLE_SLUGS.ORGANIZATION_ADMIN,
    description: 'Manage organization profile, settings, members, invitations, and roles',
    permissions: [
      PERMISSION_KEYS.ORGANIZATION_READ,
      PERMISSION_KEYS.ORGANIZATION_UPDATE,
      PERMISSION_KEYS.ORGANIZATION_MANAGE_SETTINGS,
      PERMISSION_KEYS.MEMBERSHIPS_READ,
      PERMISSION_KEYS.MEMBERSHIPS_UPDATE_ROLE,
      PERMISSION_KEYS.MEMBERSHIPS_SUSPEND,
      PERMISSION_KEYS.INVITATIONS_CREATE,
      PERMISSION_KEYS.INVITATIONS_READ,
      PERMISSION_KEYS.INVITATIONS_REVOKE,
      PERMISSION_KEYS.ROLES_READ,
      PERMISSION_KEYS.ROLES_MANAGE,
      PERMISSION_KEYS.AUDIT_LOGS_READ,
    ],
  },
  {
    name: 'Manager',
    slug: SYSTEM_ROLE_SLUGS.MANAGER,
    description: 'View organization details, invite team members, and review audit logs',
    permissions: [
      PERMISSION_KEYS.ORGANIZATION_READ,
      PERMISSION_KEYS.MEMBERSHIPS_READ,
      PERMISSION_KEYS.INVITATIONS_CREATE,
      PERMISSION_KEYS.INVITATIONS_READ,
      PERMISSION_KEYS.ROLES_READ,
      PERMISSION_KEYS.AUDIT_LOGS_READ,
    ],
  },
  {
    name: 'Member',
    slug: SYSTEM_ROLE_SLUGS.MEMBER,
    description: 'Standard organization member access',
    permissions: [PERMISSION_KEYS.ORGANIZATION_READ, PERMISSION_KEYS.MEMBERSHIPS_READ],
  },
];

export interface AuthTokensResponse {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
}

export interface AuthenticatedUserProfile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  emailVerified: boolean;
  isActive: boolean;
  lastLoginAt: string | null;
}

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  roleSlug: string;
  roleName: string;
  membershipStatus: 'INVITED' | 'ACTIVE' | 'SUSPENDED';
}

export interface AuthSessionResponse {
  user: AuthenticatedUserProfile;
  activeTenantId: string | null;
  organizations: OrganizationSummary[];
  tokens: AuthTokensResponse;
}

export interface OrganizationDetail {
  id: string;
  name: string;
  slug: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  settings: Record<string, unknown> | null;
  roleSlug: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MembershipSummary {
  id: string;
  userId: string;
  email: string;
  fullName: string | null;
  roleSlug: string;
  roleName: string;
  status: 'INVITED' | 'ACTIVE' | 'SUSPENDED';
  joinedAt: string | null;
}

export interface InvitationSummary {
  id: string;
  email: string;
  roleSlug: string;
  roleName: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'REVOKED' | 'EXPIRED';
  expiresAt: string;
  createdAt: string;
}

export interface InvitationPreview {
  organizationName: string;
  roleName: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'REVOKED' | 'EXPIRED';
  expiresAt: string;
  maskedEmail: string;
}
