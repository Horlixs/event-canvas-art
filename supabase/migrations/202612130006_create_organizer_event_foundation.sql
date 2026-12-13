-- Stage 1 foundation: organiser workspaces and event lifecycle.
-- Applied directly to the live Supabase project on 2026-12-13 because the
-- project has no migration history. This file records the applied SQL;
-- do not replay historical repository migrations to populate migration history.

CREATE TABLE public.organizers (
  id uuid PRIMARY KEY DEFAULT auth.uid()
    REFERENCES auth.users(id) ON DELETE RESTRICT,
  display_name text NOT NULL CHECK (length(btrim(display_name)) BETWEEN 1 AND 100),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
  organizer_id uuid NOT NULL REFERENCES public.organizers(id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 180),
  summary text CHECK (summary IS NULL OR length(summary) <= 300),
  description text,
  category text CHECK (category IS NULL OR length(category) <= 80),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'paused', 'cancelled', 'archived')),
  visibility text NOT NULL DEFAULT 'public'
    CHECK (visibility IN ('public', 'unlisted', 'invite_only')),
  starts_at timestamptz,
  ends_at timestamptz,
  timezone text NOT NULL DEFAULT 'Africa/Lagos'
    CHECK (length(btrim(timezone)) BETWEEN 1 AND 100),
  location_type text NOT NULL DEFAULT 'in_person'
    CHECK (location_type IN ('in_person', 'online', 'hybrid')),
  venue_name text CHECK (venue_name IS NULL OR length(venue_name) <= 180),
  venue_address text CHECK (venue_address IS NULL OR length(venue_address) <= 500),
  city text CHECK (city IS NULL OR length(city) <= 120),
  country_code char(2) CHECK (country_code IS NULL OR country_code ~ '^[A-Z]{2}$'),
  cover_image_url text,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  CONSTRAINT events_end_after_start
    CHECK (starts_at IS NULL OR ends_at IS NULL OR ends_at > starts_at),
  CONSTRAINT events_published_timestamp_required
    CHECK (status <> 'published' OR published_at IS NOT NULL)
);

CREATE INDEX events_organizer_created_idx
  ON public.events (organizer_id, created_at DESC);
CREATE INDEX events_public_discovery_idx
  ON public.events (starts_at ASC)
  WHERE status = 'published' AND visibility = 'public';

CREATE TRIGGER organizers_set_updated_at
BEFORE UPDATE ON public.organizers
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER events_set_updated_at
BEFORE UPDATE ON public.events
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.organizers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY organizers_select_owner_admin_or_public_event
ON public.organizers FOR SELECT TO anon, authenticated
USING (
  id = (SELECT auth.uid())
  OR public.is_admin()
  OR EXISTS (
    SELECT 1 FROM public.events e
    WHERE e.organizer_id = organizers.id
      AND e.status = 'published'
      AND e.visibility = 'public'
  )
);

CREATE POLICY organizers_insert_owner_or_admin
ON public.organizers FOR INSERT TO authenticated
WITH CHECK (id = (SELECT auth.uid()) OR public.is_admin());

CREATE POLICY organizers_update_owner_or_admin
ON public.organizers FOR UPDATE TO authenticated
USING (id = (SELECT auth.uid()) OR public.is_admin())
WITH CHECK (id = (SELECT auth.uid()) OR public.is_admin());

CREATE POLICY events_select_owner_admin_or_public
ON public.events FOR SELECT TO anon, authenticated
USING (
  organizer_id = (SELECT auth.uid())
  OR public.is_admin()
  OR (status = 'published' AND visibility = 'public')
);

CREATE POLICY events_insert_owner_or_admin
ON public.events FOR INSERT TO authenticated
WITH CHECK (organizer_id = (SELECT auth.uid()) OR public.is_admin());

CREATE POLICY events_update_owner_or_admin
ON public.events FOR UPDATE TO authenticated
USING (organizer_id = (SELECT auth.uid()) OR public.is_admin())
WITH CHECK (organizer_id = (SELECT auth.uid()) OR public.is_admin());

REVOKE ALL PRIVILEGES ON TABLE public.organizers, public.events
  FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.organizers, public.events TO anon, authenticated;

GRANT INSERT (id, display_name, slug)
  ON TABLE public.organizers TO authenticated;
GRANT UPDATE (display_name, slug)
  ON TABLE public.organizers TO authenticated;

GRANT INSERT (
  organizer_id, slug, title, summary, description, category,
  status, visibility, starts_at, ends_at, timezone, location_type,
  venue_name, venue_address, city, country_code, cover_image_url, published_at
) ON TABLE public.events TO authenticated;
GRANT UPDATE (
  slug, title, summary, description, category, status, visibility,
  starts_at, ends_at, timezone, location_type, venue_name,
  venue_address, city, country_code, cover_image_url, published_at
) ON TABLE public.events TO authenticated;
