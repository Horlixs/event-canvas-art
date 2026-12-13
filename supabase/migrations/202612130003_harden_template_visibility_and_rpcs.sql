-- Approved Stage 0 security remediation batch.
-- Applied directly to the live Supabase project because its migration history
-- is absent. This file records the exact applied changes; it does not create
-- or fabricate historical migration entries. Do not replay legacy migrations
-- until the live schema baseline is reconciled.

ALTER POLICY "templates_select_public"
ON public.templates
USING (
  (deleted_at IS NULL AND is_private IS FALSE)
  OR ((SELECT auth.uid()) IS NOT NULL AND (SELECT auth.uid()) = user_id)
  OR public.is_admin()
);

CREATE OR REPLACE FUNCTION public.increment_template_stat(
  template_slug text,
  stat_name text,
  amount integer DEFAULT 1
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_rows integer;
BEGIN
  IF amount IS DISTINCT FROM 1 THEN
    RAISE EXCEPTION 'amount must be exactly 1';
  END IF;

  IF stat_name = 'views' THEN
    UPDATE public.templates
    SET views = views + 1
    WHERE slug = template_slug
    RETURNING 1 INTO v_rows;
  ELSIF stat_name = 'downloads' THEN
    UPDATE public.templates
    SET downloads = downloads + 1
    WHERE slug = template_slug
    RETURNING 1 INTO v_rows;
  ELSIF stat_name = 'shares' THEN
    UPDATE public.templates
    SET shares = shares + 1
    WHERE slug = template_slug
    RETURNING 1 INTO v_rows;
  ELSE
    RAISE EXCEPTION 'invalid stat_name: %', stat_name;
  END IF;

  IF v_rows IS NULL THEN
    RAISE EXCEPTION 'template not found for slug: %', template_slug;
  END IF;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.empty_trash()
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.empty_trash()
  TO authenticated;

REVOKE EXECUTE ON FUNCTION public.soft_delete_template(uuid)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.soft_delete_template(uuid)
  TO authenticated;

REVOKE EXECUTE ON FUNCTION public.restore_template(uuid)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.restore_template(uuid)
  TO authenticated;

REVOKE EXECUTE ON FUNCTION public.permanent_delete_template(uuid)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.permanent_delete_template(uuid)
  TO authenticated;
