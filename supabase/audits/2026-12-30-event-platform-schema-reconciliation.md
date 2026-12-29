# Dummmy Event Platform — Live Schema Reconciliation

**Audit date:** 30 December 2026  
**Supabase project:** `Dummy` (`ugwrndjpzzfgmklijdjy`)  
**Project status:** `ACTIVE_HEALTHY` · PostgreSQL 17.11  
**Repository branch:** `feat/design-mode-ui-refresh`  
**Audit mode:** Read-only. No SQL writes, migration changes, grants, policy changes, Storage changes, Auth settings changes, or production data changes were made.

This document records the observed live state and its differences from the repository. It is not a migration script, a security certification, or approval to modify production.

## 1. Executive result

The live database contains event/organiser groundwork, but the repository still has no user-facing event-management implementation.

| Area | Observed live state | Repository state | Reconciliation classification |
|---|---|---|---|
| `templates` | Present | Created and evolved by tracked migrations | Repository-managed; live state has later security refinements |
| `profiles` | Present | Created by `20260404_create_profiles_table.sql` | Repository-managed; live policy differs from migration |
| `auth_identity_unlink_audit` | Present | No creating migration found; generated type exists | Live-only; provenance unknown |
| `organizers` | Present; 1 row | No creating migration found | Live-only; provenance unknown |
| `events` | Present; 2 rows, both drafts | No creating migration found | Live-only; provenance unknown |
| `event-covers` bucket | Present; public; 5 MiB | No bucket/policy migration found | Live-only; provenance unknown |
| Event tickets, registrations, orders, payments, refunds, issued tickets, check-ins | Not present in inspected public application schema | No implementation | Not built |

The existing `/dashboard` and `/explore` remain template/design experiences. No event creation, organiser dashboard, public event discovery/detail, registration, ticketing, attendee management, payment, QR, or check-in experience was found.

## 2. Project and migration-history reconciliation

- The current `supabase/config.toml` points to `ugwrndjpzzfgmklijdjy`, matching the connected `Dummy` project.
- The connected project was created on **26 February 2026** and is healthy.
- Supabase's project migration listing returned **zero application migrations**.
- The repository contains four SQL migrations:
  1. `20251206235602_633cf32c-10d6-4140-b064-00f2d162824c.sql`
  2. `20260404_create_profiles_table.sql`
  3. `20260917_trash_and_admin_delete.sql`
  4. `202612130001_secure_template_visibility_and_trash_purge.sql`
- The first repository connection commit (6 December 2025) references a different Supabase project ref, `vwzxqbvgwpfnkcxzvjyn`. The current project was created later and the current config now references `Dummy`. This establishes that the repository's initial Supabase connection was different; it does **not** establish whether the current project was cloned, migrated, or independently rebuilt.
- The three records in `storage.migrations` are Storage subsystem metadata and must not be mistaken for the application's Supabase migration history.
- No tracked migration, searched commit, or matching code-search result was found for `CREATE TABLE public.events`, `CREATE TABLE public.organizers`, or the `event-covers` bucket. This is evidence of missing repository provenance, not proof of how the live objects were created.

**Conclusion:** the live database and repository migration history cannot currently be treated as one reproducible migration sequence. Do not replay the four repository migrations against production, insert migration-history rows manually, or create a baseline by guessing.

## 3. Live application table inventory

All five public application tables have RLS enabled. No public-schema views were found.

### `events` — live-only, provenance unknown

Observed columns:

- Identity/ownership: `id`, `organizer_id`, `slug`, `custom_slug`.
- Content: `title`, `summary`, `description`, `category`, `cover_image_url`.
- Publication: `status`, `visibility`, `published_at`.
- Schedule: `starts_at`, `ends_at`, `timezone` (default `Africa/Lagos`).
- Location: `location_type`, `venue_name`, `venue_address`, `city`, `country_code`.
- Audit: `created_at`, `updated_at`.

Observed checks and indexes include title/summary/category/location length bounds; valid slug formats; allowed status (`draft`, `published`, `paused`, `cancelled`, `archived`), visibility (`public`, `unlisted`, `invite_only`) and location types; end-after-start; published timestamp required for published events; unique primary slug; partial unique custom slug; organiser-created listing index; and public discovery index.

The event route-slug trigger locks candidate slugs and rejects collisions between generated and custom route slugs. An updated-at trigger is also present.

The two observed event records are drafts. Their existence is database groundwork only.

### `organizers` — live-only, provenance unknown

Observed columns: `id`, `display_name`, `slug`, `created_at`, `updated_at`.

- `id` is both the primary key and a foreign key to `auth.users(id)` with `ON DELETE RESTRICT`.
- `events.organizer_id` references `organizers.id` with `ON DELETE RESTRICT`.
- Display name is constrained to 1–100 trimmed characters; slug is unique and lowercase hyphenated.
- One organiser profile per auth user is encoded by this key structure.

**Product decision still required:** confirm whether one organiser profile per account is the intended first-release model, or whether team/staff membership is expected to be foundational. Do not silently introduce an organisation/team prerequisite; event management must remain independently usable.

### `profiles` — repository-managed, live policy drift

The table matches the repository profile migration in its core columns and auth-user relationship. The live trigger `on_auth_user_created` calls `public.handle_new_user()`.

The repository migration originally defines authenticated profile SELECT with `USING (true)`; live state instead restricts SELECT to the owner or `is_admin()`. The live policy is the privacy-preserving state and must not be replaced with the broader migration policy during reconciliation.

The admin dashboard reads profile email data for platform administration. Preserve that authorised admin workflow while keeping profile email inaccessible to ordinary users.

A further consistency check is needed: the signup client sends `full_name` in auth user metadata, while the live profile trigger reads the `username` metadata key. This can leave the profile username null unless another path fills it.

### `templates` — repository-managed, policy duplication to review

The live table contains the expected design/template fields, custom slug, privacy flag, usage counters, registration link, optional event name, creator name, and trash timestamp.

The current public read policy limits anonymous/public reads to non-deleted, non-private templates while allowing owners and admins to read their own records. The legacy unrestricted public-read policy was removed by the tracked December 2026 migration.

There are redundant permissive owner policies for insert, update, and delete (legacy and newer policy names). PostgreSQL combines permissive policies with OR. They appear to repeat owner access rather than intentionally add a new capability, but should be consolidated only in a separately tested security migration.

### `auth_identity_unlink_audit` — live-only, provenance unknown

Observed columns: `id`, `user_id`, `provider`, `identity_data`, `removed_at`, `removed_by`, `reason`.

The generated TypeScript types include this table, but no repository migration creates it and no current application call site was found in the searched code. Its `identity_data` JSON may contain sensitive identity information, so it should not be treated as ordinary public application data.

Its policies overlap:
- An admin-only policy checks `auth.jwt() ->> 'role' = 'admin'`.
- Owner insert/select policies use `auth.uid()`.
- A service insert policy checks `auth.jwt() ->> 'can_insert_audit' = 'true'`.

The `role` JWT claim normally represents the Postgres request role (for example `authenticated`), not an application admin role. Confirm whether a custom token hook intentionally overrides it; otherwise this admin predicate is likely ineffective. Do not change it until the intended audit writer and admin reader are identified.

## 4. Grants, RLS, and Storage access matrix

RLS and SQL grants are separate controls. The live schema grants `USAGE` on `public` to client roles and does not grant them schema `CREATE`. All five public application tables have RLS enabled.

| Table | `anon` SQL grants | `authenticated` SQL grants | Current RLS direction |
|---|---|---|---|
| `events` | SELECT only | SELECT only | Public published/public reads; owner/admin reads; owner/admin insert/update policies |
| `organizers` | SELECT only | SELECT only | Owner/admin reads and writes; public organiser read when linked to a published public event |
| `profiles` | No browser grant observed | Broad table privileges | SELECT owner/admin; UPDATE owner; no client INSERT/DELETE policy |
| `templates` | Broad table privileges | Broad table privileges | Public non-private/non-deleted read; owner/admin operations |
| `auth_identity_unlink_audit` | Broad table privileges | Broad table privileges | Owner/admin/service-claim policies; no anonymous policy |

### Event write blocker

The live `events` and `organizers` tables have owner/admin INSERT and UPDATE RLS policies, but browser roles have only SELECT table grants. A policy does not grant SQL privileges. Therefore, direct browser Data API creation/update is not enabled by the observed grants, even though write policies exist.

Do not solve this by granting writes immediately. First review the full event ownership model, admin predicate, column-level exposure, and tests; then grant only the operations required by the approved client/server architecture.

### Audit-table least-privilege concern

`anon` and `authenticated` hold broad SQL privileges on `auth_identity_unlink_audit`, including write/delete-class privileges, while RLS currently denies anonymous access through the absence of anon policies. RLS is an important second barrier, but the grants are broader than needed and the table contains identity-related data. Revoke/regrant design should be prepared after call-site and provenance review, not applied during this audit.

### Storage: `event-covers`

- Public bucket: `true`.
- Maximum object size: 5 MiB.
- MIME types: JPEG, PNG, WebP, AVIF.
- Authenticated owner policies require object paths whose first segment is the caller's user ID and whose second segment is an event ID owned by that caller.
- Upload, update, delete, and owner SELECT policies all check the matching event/organiser ownership.
- The policy requires the event row to exist before the cover object can be uploaded.
- A public bucket makes object retrieval by public URL possible; the authenticated owner SELECT policy is not a privacy boundary for public-bucket downloads.

The product must explicitly confirm that event covers are public assets. Do not store private attendee documents or other confidential files in this bucket.

## 5. Function and trigger review

The review compared live definitions, `SECURITY DEFINER` mode, search-path settings, execution ACLs, repository migrations, and searched frontend call sites.

| Function | Live execution access | Repository/call-site comparison | Assessment |
|---|---|---|---|
| `increment_template_stat(text,text,integer)` | anon + authenticated | Explicitly granted in initial migration; called by `src/lib/templates.ts` | Intentional public counter RPC, but counters can be inflated by repeated calls; rate/abuse controls need consideration |
| `is_admin()` | anon + authenticated | Explicitly granted in trash migration; used by RLS and privileged template functions | Anonymous call returns only false; authenticated call returns caller's admin status. Review hard-coded email-based admin model and keep function exposure deliberate |
| `is_admin(uuid)` | service_role only | Migration grants anon/authenticated; no browser call site found | Live grant drift; arbitrary-user lookup should remain privileged unless a reviewed need exists |
| `has_role(uuid,text)` | service_role only | Migration grants anon/authenticated; no browser call site found | Live grant drift; review whether this compatibility helper is still needed |
| `get_provider_for_email(text)` | service_role only | Initial migration grants anon/authenticated; called by `src/hooks/useAuth.tsx` | **Confirmed application permission mismatch.** Browser RPC calls cannot execute it; the hook catches the error and returns null, disabling provider pre-checks |
| `check_email_exists_for_other_user(text,uuid)` | service_role only | Migration grants authenticated; type exists; no current call site found | Live grant drift; retain privileged unless an actual use is established |
| `cleanup_duplicate_user(uuid,text)` | service_role only | Migration grants authenticated; type exists; no current call site found | Live grant drift; destructive auth-user deletion helper; keep privileged and verify whether it is still needed |
| `soft_delete_template(uuid)` | authenticated | Called by template helpers | Owner/admin predicate and auth.uid check are present |
| `restore_template(uuid)` | authenticated | Called by template helpers | Owner/admin predicate and auth.uid check are present |
| `permanent_delete_template(uuid)` | authenticated | Called by template helpers | Owner/admin predicate and auth.uid check are present |
| `empty_trash()` | authenticated | Called by template helpers | Requires auth.uid; deletes own trash or all trash for admin |
| `purge_expired_trash()` | authenticated | Called by admin dashboard | Current function checks admin before platform-wide purge; December migration revoked anon/PUBLIC execute |
| `handle_new_user()` | trigger execution | Called by `auth.users` insert trigger | Creates profile row; uses fully qualified table and `pg_catalog.now()` |
| `prevent_google_link()` | trigger execution | Called by `auth.identities` insert trigger | Contains a hard-coded `user@example.com` exception; verify whether this is a deliberate account-specific block or stale placeholder |

The Supabase security checks currently report:
- Two `SECURITY DEFINER` functions callable by `anon`: `increment_template_stat` and `is_admin()`.
- Seven callable by `authenticated`: those two plus the five template-trash RPCs.
- Leaked Password Protection is disabled.

These findings are not all equivalent. The public counter and caller-only admin-status functions have plausible product uses; the destructive trash functions have in-function ownership/admin checks; the browser-callable status still warrants deliberate review. No permissions were changed.

### Search-path observations

Several security-definer functions use `search_path = public` or `public, auth`; others use an empty search path and qualified references. The functions that remain security-definer should be individually hardened and tested. Do not bulk-change them to invoker mode: the template operations intentionally perform protected operations after their own explicit owner/admin checks, and the auth trigger functions need access unavailable to ordinary clients.

## 6. Repository call-site and type drift

- `src/lib/templates.ts` calls `increment_template_stat`, `soft_delete_template`, `restore_template`, `permanent_delete_template`, `empty_trash`, and `purge_expired_trash`.
- `src/hooks/useAuth.tsx` calls `get_provider_for_email`; its error handling hides the current permission failure by returning `null`.
- `src/pages/AdminDashboard.tsx` reads all profiles for its platform user statistics; this must remain an explicitly authorised admin operation.
- Current generated `src/integrations/supabase/types.ts` includes `templates`, `profiles`, and `auth_identity_unlink_audit`, plus template/auth RPCs. It omits the live `organizers` and `events` tables.
- Do not regenerate types until the live schema contract and migration baseline are reconciled. Regeneration now would encode an unreviewed live-only schema into the application.

## 7. Object provenance classification

| Object | Classification | Evidence / unresolved point |
|---|---|---|
| `templates`, template functions, trash functions | Repository-managed | Tracked migrations and matching frontend call sites exist |
| `profiles`, `handle_new_user`, profile auth trigger | Repository-managed, with live policy/function drift | Tracked profile migration exists; live policy is narrower |
| `auth_identity_unlink_audit` | Live-only, unknown provenance | Live table, RLS, policies, and grants exist; no creating migration/call site found |
| `organizers`, `events`, event route trigger/function | Live-only, unknown provenance | Live tables and triggers exist; no creating migration found |
| `event-covers` bucket and four owner policies | Live-only, unknown provenance | Live bucket/policies exist; no repository setup migration found |
| Supabase Auth, Storage, Realtime and extension objects | Platform-managed unless individually identified otherwise | Excluded from app baseline unless a project-owned custom object is confirmed |

No evidence currently identifies whether the event objects were created in the dashboard, through an untracked branch, by another deployment tool, or by another source. Their provenance remains unknown.

## 8. Reconciliation and migration-recovery strategy

1. **Keep production frozen.** No DDL, DML, grants, policies, Storage, Auth, or migration-history changes during this phase.
2. **Preserve the repository migrations as historical source files.** Do not delete or rewrite them to mimic the current database.
3. **Capture a schema-only export from the current project** for application-owned objects: public tables, columns, constraints, indexes, functions, triggers, policies, grants, and the event Storage bucket/policies. Exclude user rows, secrets, Auth credentials, and Supabase platform internals.
4. **Resolve the project lineage.** Confirm why the original repository project ref differs from the current project ref and whether any external migration source or backup exists. If unavailable, explicitly treat the live schema as an observed baseline, not recovered historical truth.
5. **Build a clean baseline candidate in an isolated database.** Include only verified app-owned objects and a deliberate security model. Do not include platform-owned Storage/Auth internals.
6. **Test the baseline against the observed live contract** in the isolated environment, including object existence, indexes, constraints, triggers, grants, RLS allow/deny cases, Storage object path rules, and current frontend RPC dependencies.
7. **Review differences and produce an exact migration-history recovery proposal.** The proposal must explain how the current empty migration history will be reconciled without rerunning historical DDL against existing production objects.
8. **Only after explicit approval**, prepare a separately scoped production operation with a rollback/recovery plan. No production migration-history or schema operation is authorised by this document.

No isolated Supabase branch/project was created for this audit. The project has no existing development branches, and a new branch/project may incur cost; cost and explicit approval must be obtained before creating one.

## 9. Outstanding gates before Stage 0 can close

- [ ] Confirm current project lineage and provenance of the three live-only application objects (audit table, event/organiser tables, event bucket).
- [ ] Obtain and retain a complete schema-only export of application-owned objects.
- [ ] Resolve the `get_provider_for_email` live grant mismatch and decide whether the other stale RPC grants should remain service-role-only. Any fix needs a separate scope and verification.
- [ ] Review admin identity design, JWT admin predicate on the audit table, hard-coded auth exception, and security-definer search paths.
- [ ] Design least-privilege grants for all application tables, especially `auth_identity_unlink_audit`, while preserving admin profile access.
- [ ] Confirm whether event covers are intentionally public and whether one organiser profile per auth user is the intended product model.
- [ ] Reconcile generated TypeScript types only after schema ownership and migration history are settled.
- [ ] Build and test the migration baseline in an isolated environment.
- [ ] Review and approve the exact migration-history recovery proposal.

**Stage 0 remains open.** The audit is materially more complete, but it is not a green light for event feature implementation or production schema changes. Stage 1 must be separately scoped after these gates are resolved.
