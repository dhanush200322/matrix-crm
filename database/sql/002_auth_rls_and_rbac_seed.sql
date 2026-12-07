-- MATRIX CRM — Phase 1.5: Auth, Session, Invitation RLS & RBAC Permission Seed
-- Executed by: matrix_crm_migrator (non-superuser DB owner)

-- 1. Context helper functions (fail-closed NULL when unset)
CREATE OR REPLACE FUNCTION public.current_user_uuid()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(current_setting('app.current_user_id', true), '')::uuid;
$$;

CREATE OR REPLACE FUNCTION public.current_invitation_token_hash()
RETURNS text
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(current_setting('app.invitation_token_hash', true), '');
$$;

-- 2. Least-privilege table & function grants for matrix_crm_app
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.user_sessions,
  public.password_reset_tokens,
  public.invitations
TO matrix_crm_app;

GRANT EXECUTE ON FUNCTION
  public.current_user_uuid(),
  public.current_invitation_token_hash()
TO matrix_crm_app;

-- 3. Enable and FORCE Row-Level Security on new tables
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions FORCE ROW LEVEL SECURITY;

ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_tokens FORCE ROW LEVEL SECURITY;

ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations FORCE ROW LEVEL SECURITY;

-- 4. Policies for user_sessions
DROP POLICY IF EXISTS user_sessions_select_policy ON public.user_sessions;
CREATE POLICY user_sessions_select_policy ON public.user_sessions
  FOR SELECT
  TO matrix_crm_app
  USING (
    user_id = public.current_user_uuid()
    OR refresh_token_hash = NULLIF(current_setting('app.refresh_token_hash', true), '')
  );

DROP POLICY IF EXISTS user_sessions_write_policy ON public.user_sessions;
CREATE POLICY user_sessions_write_policy ON public.user_sessions
  FOR ALL
  TO matrix_crm_app
  USING (user_id = public.current_user_uuid())
  WITH CHECK (user_id = public.current_user_uuid());

-- 5. Policies for password_reset_tokens
DROP POLICY IF EXISTS password_reset_tokens_select_policy ON public.password_reset_tokens;
CREATE POLICY password_reset_tokens_select_policy ON public.password_reset_tokens
  FOR SELECT
  TO matrix_crm_app
  USING (
    user_id = public.current_user_uuid()
    OR token_hash = NULLIF(current_setting('app.reset_token_hash', true), '')
  );

DROP POLICY IF EXISTS password_reset_tokens_write_policy ON public.password_reset_tokens;
CREATE POLICY password_reset_tokens_write_policy ON public.password_reset_tokens
  FOR ALL
  TO matrix_crm_app
  USING (user_id = public.current_user_uuid())
  WITH CHECK (user_id = public.current_user_uuid());

-- 6. Policies for invitations (tenant-scoped writes; tenant OR token-hash lookup for SELECT)
DROP POLICY IF EXISTS invitations_select_policy ON public.invitations;
CREATE POLICY invitations_select_policy ON public.invitations
  FOR SELECT
  TO matrix_crm_app
  USING (
    tenant_id = public.current_tenant_uuid()
    OR token_hash = public.current_invitation_token_hash()
  );

DROP POLICY IF EXISTS invitations_insert_policy ON public.invitations;
CREATE POLICY invitations_insert_policy ON public.invitations
  FOR INSERT
  TO matrix_crm_app
  WITH CHECK (tenant_id = public.current_tenant_uuid());

DROP POLICY IF EXISTS invitations_update_policy ON public.invitations;
CREATE POLICY invitations_update_policy ON public.invitations
  FOR UPDATE
  TO matrix_crm_app
  USING (tenant_id = public.current_tenant_uuid())
  WITH CHECK (tenant_id = public.current_tenant_uuid());

DROP POLICY IF EXISTS invitations_delete_policy ON public.invitations;
CREATE POLICY invitations_delete_policy ON public.invitations
  FOR DELETE
  TO matrix_crm_app
  USING (tenant_id = public.current_tenant_uuid());

-- 7. Update tenants, memberships, roles, and audit_logs policies to support authenticated org discovery
DROP POLICY IF EXISTS tenants_isolation_policy ON public.tenants;
DROP POLICY IF EXISTS tenants_select_policy ON public.tenants;
CREATE POLICY tenants_select_policy ON public.tenants
  FOR SELECT
  TO matrix_crm_app
  USING (
    id = public.current_tenant_uuid()
    OR EXISTS (
      SELECT 1 FROM public.memberships m
      WHERE m.tenant_id = tenants.id
        AND m.user_id = public.current_user_uuid()
        AND m.deleted_at IS NULL
    )
    OR EXISTS (
      SELECT 1 FROM public.invitations i
      WHERE i.tenant_id = tenants.id
        AND i.token_hash = public.current_invitation_token_hash()
    )
  );

DROP POLICY IF EXISTS tenants_write_policy ON public.tenants;
CREATE POLICY tenants_write_policy ON public.tenants
  FOR ALL
  TO matrix_crm_app
  USING (id = public.current_tenant_uuid())
  WITH CHECK (id = public.current_tenant_uuid());

DROP POLICY IF EXISTS memberships_isolation_policy ON public.memberships;
DROP POLICY IF EXISTS memberships_select_policy ON public.memberships;
CREATE POLICY memberships_select_policy ON public.memberships
  FOR SELECT
  TO matrix_crm_app
  USING (
    tenant_id = public.current_tenant_uuid()
    OR user_id = public.current_user_uuid()
  );

DROP POLICY IF EXISTS memberships_write_policy ON public.memberships;
CREATE POLICY memberships_write_policy ON public.memberships
  FOR ALL
  TO matrix_crm_app
  USING (tenant_id = public.current_tenant_uuid())
  WITH CHECK (tenant_id = public.current_tenant_uuid());

DROP POLICY IF EXISTS roles_isolation_policy ON public.roles;
DROP POLICY IF EXISTS roles_select_policy ON public.roles;
CREATE POLICY roles_select_policy ON public.roles
  FOR SELECT
  TO matrix_crm_app
  USING (
    tenant_id = public.current_tenant_uuid()
    OR EXISTS (
      SELECT 1 FROM public.memberships m
      WHERE m.tenant_id = roles.tenant_id
        AND m.user_id = public.current_user_uuid()
        AND m.deleted_at IS NULL
    )
    OR EXISTS (
      SELECT 1 FROM public.invitations i
      WHERE i.role_id = roles.id
        AND i.token_hash = public.current_invitation_token_hash()
    )
  );

DROP POLICY IF EXISTS roles_write_policy ON public.roles;
CREATE POLICY roles_write_policy ON public.roles
  FOR ALL
  TO matrix_crm_app
  USING (tenant_id = public.current_tenant_uuid())
  WITH CHECK (tenant_id = public.current_tenant_uuid());

DROP POLICY IF EXISTS audit_logs_select_policy ON public.audit_logs;
CREATE POLICY audit_logs_select_policy ON public.audit_logs
  FOR SELECT
  TO matrix_crm_app
  USING (
    tenant_id = public.current_tenant_uuid()
    OR (tenant_id IS NULL AND actor_user_id = public.current_user_uuid())
  );

DROP POLICY IF EXISTS audit_logs_insert_policy ON public.audit_logs;
CREATE POLICY audit_logs_insert_policy ON public.audit_logs
  FOR INSERT
  TO matrix_crm_app
  WITH CHECK (
    tenant_id = public.current_tenant_uuid()
    OR (
      tenant_id IS NULL
      AND (actor_user_id IS NULL OR actor_user_id = public.current_user_uuid())
    )
  );

-- 8. Seed canonical RBAC permissions catalog
INSERT INTO public.permissions (key, resource, action, description, updated_at)
VALUES
  ('organization.read', 'organization', 'read', 'View organization profile and settings', now()),
  ('organization.update', 'organization', 'update', 'Update organization profile', now()),
  ('organization.manage_settings', 'organization', 'manage_settings', 'Manage organization settings', now()),
  ('organization.suspend', 'organization', 'suspend', 'Suspend or reactivate organization', now()),
  ('memberships.read', 'memberships', 'read', 'View organization members', now()),
  ('memberships.update_role', 'memberships', 'update_role', 'Change member roles', now()),
  ('memberships.suspend', 'memberships', 'suspend', 'Suspend or reactivate memberships', now()),
  ('invitations.create', 'invitations', 'create', 'Invite new team members', now()),
  ('invitations.read', 'invitations', 'read', 'View pending and historical invitations', now()),
  ('invitations.revoke', 'invitations', 'revoke', 'Revoke pending invitations', now()),
  ('roles.read', 'roles', 'read', 'View roles and permissions', now()),
  ('roles.manage', 'roles', 'manage', 'Manage custom roles and permissions', now()),
  ('audit_logs.read', 'audit_logs', 'read', 'View organization audit logs', now())
ON CONFLICT (key) DO UPDATE SET
  resource = EXCLUDED.resource,
  action = EXCLUDED.action,
  description = EXCLUDED.description,
  updated_at = now();
