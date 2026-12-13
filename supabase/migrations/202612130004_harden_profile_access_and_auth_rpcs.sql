-- Approved Stage 0 admin/profile and auth-enumeration hardening.
-- Applied directly to the live Supabase project because migration history
-- is absent. This file records the applied forward changes; it does not
-- fabricate or reconcile historical migration entries.

DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  (SELECT auth.uid()) = id
  OR public.is_admin()
);

REVOKE ALL PRIVILEGES ON TABLE public.profiles FROM anon;

REVOKE EXECUTE ON FUNCTION public.get_provider_for_email(text)
  FROM PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, text)
  FROM PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.is_admin(uuid)
  FROM PUBLIC, anon, authenticated;
