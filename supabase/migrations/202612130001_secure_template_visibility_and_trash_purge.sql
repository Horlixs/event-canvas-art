-- Align template visibility with the existing soft-delete policy and protect global trash cleanup.
-- No tables, columns, or product behaviour are added.

-- PostgreSQL combines permissive policies with OR. This legacy unrestricted policy
-- bypasses the deleted_at restriction in templates_select_public.
DROP POLICY IF EXISTS "Templates are publicly readable" ON public.templates;

-- Expired-trash cleanup is a platform-wide destructive operation. Keep it callable
-- by authenticated sessions used by the existing dashboard flow, but make it admin-only.
CREATE OR REPLACE FUNCTION public.purge_expired_trash()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_deleted_count integer;
BEGIN
  IF NOT public.is_admin() THEN
    RETURN 0;
  END IF;

  DELETE FROM public.templates
  WHERE deleted_at IS NOT NULL
    AND deleted_at < (now() - INTERVAL '30 days');

  GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
  RETURN v_deleted_count;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.purge_expired_trash() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.purge_expired_trash() TO authenticated;
