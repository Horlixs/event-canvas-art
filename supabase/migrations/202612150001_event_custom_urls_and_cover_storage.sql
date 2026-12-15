-- Event URL aliases and secure cover-image storage.
-- Applied directly to the live Supabase project on 2026-12-15.
-- This file is an audit record; it is not registered in migration history.

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS custom_slug text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'events_custom_slug_format'
      AND conrelid = 'public.events'::regclass
  ) THEN
    ALTER TABLE public.events
      ADD CONSTRAINT events_custom_slug_format
      CHECK (custom_slug IS NULL OR custom_slug ~ '^[a-z0-9-]{3,30}$');
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS events_custom_slug_unique
  ON public.events (custom_slug)
  WHERE custom_slug IS NOT NULL;

CREATE OR REPLACE FUNCTION public.enforce_event_route_slug_uniqueness()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  route_slug text;
BEGIN
  FOR route_slug IN
    SELECT DISTINCT candidate
    FROM pg_catalog.unnest(ARRAY[NEW.slug, NEW.custom_slug]) AS candidate
    WHERE candidate IS NOT NULL
    ORDER BY candidate
  LOOP
    PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(route_slug, 0));
  END LOOP;

  IF EXISTS (
    SELECT 1
    FROM public.events AS e
    WHERE e.id IS DISTINCT FROM NEW.id
      AND (
        e.slug = NEW.slug
        OR e.custom_slug = NEW.slug
        OR (
          NEW.custom_slug IS NOT NULL
          AND (e.slug = NEW.custom_slug OR e.custom_slug = NEW.custom_slug)
        )
      )
  ) THEN
    RAISE EXCEPTION 'Event URL slug is already in use'
      USING ERRCODE = '23505', CONSTRAINT = 'events_route_slug_unique';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS events_enforce_route_slug_uniqueness ON public.events;
CREATE TRIGGER events_enforce_route_slug_uniqueness
BEFORE INSERT OR UPDATE OF slug, custom_slug
ON public.events
FOR EACH ROW
EXECUTE FUNCTION public.enforce_event_route_slug_uniqueness();

REVOKE ALL ON FUNCTION public.enforce_event_route_slug_uniqueness()
  FROM PUBLIC, anon, authenticated;

GRANT UPDATE (custom_slug) ON TABLE public.events TO authenticated;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'event-covers',
  'event-covers',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY "Event cover owners can read their objects"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'event-covers'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND EXISTS (
    SELECT 1
    FROM public.events AS e
    WHERE e.id::text = (storage.foldername(name))[2]
      AND e.organizer_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Event cover owners can upload objects"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'event-covers'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND EXISTS (
    SELECT 1
    FROM public.events AS e
    WHERE e.id::text = (storage.foldername(name))[2]
      AND e.organizer_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Event cover owners can update objects"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'event-covers'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND EXISTS (
    SELECT 1
    FROM public.events AS e
    WHERE e.id::text = (storage.foldername(name))[2]
      AND e.organizer_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  bucket_id = 'event-covers'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND EXISTS (
    SELECT 1
    FROM public.events AS e
    WHERE e.id::text = (storage.foldername(name))[2]
      AND e.organizer_id = (SELECT auth.uid())
  )
);

CREATE POLICY "Event cover owners can delete objects"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'event-covers'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND EXISTS (
    SELECT 1
    FROM public.events AS e
    WHERE e.id::text = (storage.foldername(name))[2]
      AND e.organizer_id = (SELECT auth.uid())
  )
);
