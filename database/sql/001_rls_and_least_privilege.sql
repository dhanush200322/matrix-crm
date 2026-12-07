-- MATRIX CRM — Phase 1.3: PostgreSQL Row-Level Security & Least-Privilege Foundation
-- Target: PostgreSQL 17 (pgvector/pgvector:pg17)
-- Note: This script does NOT contain hardcoded passwords. Set the password for
--       `matrix_crm_app` via your secret manager or local psql session.

-- 1. Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Create non-superuser, NOBYPASSRLS application role (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'matrix_crm_app') THEN
    CREATE ROLE matrix_crm_app
      WITH LOGIN
      NOSUPERUSER
      NOCREATEDB
      NOCREATEROLE
      NOINHERIT
      NOREPLICATION
      NOBYPASSRLS;
  END IF;
END
$$;

-- Ensure existing role retains least-privilege attributes
ALTER ROLE matrix_crm_app
  NOSUPERUSER
  NOCREATEDB
  NOCREATEROLE
  NOINHERIT
  NOREPLICATION
  NOBYPASSRLS;

-- 3. Helper function returning the transaction-local tenant UUID (fail-closed NULL if unset)
CREATE OR REPLACE FUNCTION public.current_tenant_uuid()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(current_setting('app.current_tenant_id', true), '')::uuid;
$$;

-- 4. Least-privilege schema & table permissions
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO matrix_crm_app;

-- Grant data manipulation on core tables; restrict permissions catalog and audit log mutability
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.tenants,
  public.users,
  public.roles,
  public.role_permissions,
  public.memberships
TO matrix_crm_app;

GRANT SELECT ON TABLE public.permissions TO matrix_crm_app;

-- Audit logs are append-only for the runtime application role
REVOKE UPDATE, DELETE, TRUNCATE ON TABLE public.audit_logs FROM matrix_crm_app;
GRANT SELECT, INSERT ON TABLE public.audit_logs TO matrix_crm_app;

GRANT EXECUTE ON FUNCTION public.current_tenant_uuid() TO matrix_crm_app;

-- 5. Enable and FORCE Row-Level Security on all tenant-owned tables
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenants FORCE ROW LEVEL SECURITY;

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles FORCE ROW LEVEL SECURITY;

ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions FORCE ROW LEVEL SECURITY;

ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships FORCE ROW LEVEL SECURITY;

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs FORCE ROW LEVEL SECURITY;

-- 6. Tenant isolation policies (fail-closed when app.current_tenant_id is unset/empty)
DROP POLICY IF EXISTS tenants_isolation_policy ON public.tenants;
CREATE POLICY tenants_isolation_policy ON public.tenants
  FOR ALL
  TO matrix_crm_app
  USING (id = public.current_tenant_uuid())
  WITH CHECK (id = public.current_tenant_uuid());

DROP POLICY IF EXISTS roles_isolation_policy ON public.roles;
CREATE POLICY roles_isolation_policy ON public.roles
  FOR ALL
  TO matrix_crm_app
  USING (tenant_id = public.current_tenant_uuid())
  WITH CHECK (tenant_id = public.current_tenant_uuid());

DROP POLICY IF EXISTS role_permissions_isolation_policy ON public.role_permissions;
CREATE POLICY role_permissions_isolation_policy ON public.role_permissions
  FOR ALL
  TO matrix_crm_app
  USING (tenant_id = public.current_tenant_uuid())
  WITH CHECK (tenant_id = public.current_tenant_uuid());

DROP POLICY IF EXISTS memberships_isolation_policy ON public.memberships;
CREATE POLICY memberships_isolation_policy ON public.memberships
  FOR ALL
  TO matrix_crm_app
  USING (tenant_id = public.current_tenant_uuid())
  WITH CHECK (tenant_id = public.current_tenant_uuid());

DROP POLICY IF EXISTS audit_logs_select_policy ON public.audit_logs;
CREATE POLICY audit_logs_select_policy ON public.audit_logs
  FOR SELECT
  TO matrix_crm_app
  USING (tenant_id = public.current_tenant_uuid());

DROP POLICY IF EXISTS audit_logs_insert_policy ON public.audit_logs;
CREATE POLICY audit_logs_insert_policy ON public.audit_logs
  FOR INSERT
  TO matrix_crm_app
  WITH CHECK (tenant_id = public.current_tenant_uuid());
