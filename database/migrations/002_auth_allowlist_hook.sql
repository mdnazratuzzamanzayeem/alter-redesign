-- =============================================================================
-- Alter Auth Gatekeeper — Supabase "Before User Created" Hook (Migration 002)
-- Blocks non-allowlisted Google accounts from creating rows in auth.users.
--
-- Manual Supabase Dashboard activation required after applying:
--   Authentication -> Hooks -> Before User Created -> Postgres Function ->
--   public.hook_before_user_created_allowlist
-- =============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.hook_before_user_created_allowlist(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  incoming_email TEXT;
  is_allowed     BOOLEAN;
BEGIN
  incoming_email := lower(coalesce(event -> 'user' ->> 'email', ''));

  IF incoming_email = '' THEN
    RETURN jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 403,
        'message', 'A verified administrator email is required.'
      )
    );
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.admin_allowlist
    WHERE email = incoming_email
      AND is_enabled = TRUE
  ) INTO is_allowed;

  IF NOT is_allowed THEN
    RETURN jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 403,
        'message', 'This Google account is not authorized for Alter Studio.'
      )
    );
  END IF;

  RETURN '{}'::jsonb;
END;
$$;

-- Restrict hook execution strictly to Supabase Auth admin role
REVOKE ALL ON FUNCTION public.hook_before_user_created_allowlist(jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.hook_before_user_created_allowlist(jsonb) FROM anon, authenticated;

DO $$ BEGIN
  GRANT EXECUTE ON FUNCTION public.hook_before_user_created_allowlist(jsonb) TO supabase_auth_admin;
EXCEPTION WHEN undefined_object THEN
  NULL; -- Ignored on non-Supabase PostgreSQL hosts
END $$;

COMMIT;
