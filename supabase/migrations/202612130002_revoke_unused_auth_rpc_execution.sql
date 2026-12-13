-- Restrict unused SECURITY DEFINER auth helpers from client roles.
-- Applied directly to the live project after verifying the exact signatures.
-- Production migration history is currently absent; do not replay the historical
-- migration directory until the live schema and migration baseline are reconciled.

REVOKE EXECUTE ON FUNCTION public.cleanup_duplicate_user(uuid, text)
  FROM PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.check_email_exists_for_other_user(text, uuid)
  FROM PUBLIC, anon, authenticated;
