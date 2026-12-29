# Dummmy Product Experience Refinement — Scope

## Product positioning
Dummmy is primarily an event management platform. Event creation, publishing, registration, ticketing, attendee management, check-in, and event oversight are the central product experience. The Creative Studio and DP creation are integrated supporting capabilities, but remain optional and independently usable. Users must not be forced to create a design, template, DP, or organisation before managing an event; likewise, DP creation must not require an event.

## Homepage refinement
- Refactor the homepage messaging so the first impression accurately positions Dummmy as an event management platform.
- Make event organisers the primary audience and communicate the event lifecycle clearly: create and publish events, manage registrations and ticketing, organise attendees, handle check-in, and monitor event performance.
- Present the Creative Studio as a complementary, optional capability—not the primary product or a prerequisite for event management.
- Review every heading, eyebrow, paragraph, feature description, navigation label, CTA, button, link label, and footer description for accuracy, clarity, consistency, and purposeful wording.
- Give every CTA a clear action and destination. Distinguish organiser actions (create/manage an event, access dashboard) from attendee actions (discover events) and optional creative actions (open the Creative Studio / explore designs).
- Use consistent action language and button hierarchy. Avoid vague or misleading labels, duplicated CTAs, links styled as buttons without clear purpose, and buttons that lead to an unrelated journey.
- Preserve existing working routes and behaviours; do not invent routes or new product capabilities.
- Ensure signed-in and signed-out navigation states remain coherent, including desktop and mobile menus and account actions.
- Keep homepage sections visually cohesive with the established Dummmy visual system and ensure the messaging is responsive and readable.

## Homepage target
- Primary file: `src/pages/HomePage.tsx`
- Existing route contracts and data sources must remain unchanged.
- Recent public design/template showcase remains an optional creative discovery area, not the homepage's main proposition.

## Authentication visual refinement
- Restyle the authentication modal and standalone sign-in, sign-up, and forgot-password pages so they visibly belong to the same Dummmy design system.
- Use the existing warm neutral surfaces, ink/muted text, rust brand accent, Manrope typography, shared border/radius treatments, and theme variables. Support both light and dark themes.
- Style every authentication element consistently: heading and supporting message, sign-in/sign-up tab switcher, labels and input fields, leading/trailing icons, password visibility control, primary action, divider, Google action and mark, forgot-password link, feedback messages, and modal close control.
- Preserve all authentication behaviour, validation, loading/error/success states, redirect/callback behaviour, Google OAuth flow, route links, and form semantics.

## Editor refinements already in scope
- Preserve the existing DP editor, artboard, canvas, frame-upload, layers, properties, autosave, undo/redo, and publish behaviour.
- Remove grid/ruler-guide features. Use Figma-style alignment controls and Shift-drag axis constraints as previously specified.
- Do not merge this branch into `main` or production as part of this work.

## Explicit exclusions
- Do not change database schemas, payment/registration flows, authentication contracts, or introduce new product features.
- Do not make event management depend on DP creation or the Creative Studio.
- Do not make DP creation depend on event management or an organisation.
- Do not change the published DP generator route `/dp/:slug` unless explicitly requested.

## Completion criteria
- Homepage positioning is immediately clear: Dummmy is an event management platform.
- Event management is the primary narrative; creative tools are clearly optional and secondary.
- Every CTA is accurately labelled, consistently styled, and points to its intended existing destination.
- Desktop/mobile and signed-in/signed-out navigation remain functional.
- Existing product functionality and route contracts remain intact.

## Event platform Stage 0 — read-only architecture and schema reconciliation

### Objective
Correct and complete the event-platform architecture baseline using the current repository and connected Dummy Supabase project. This is a documentation and audit task only; it prepares the ground for a separately scoped implementation phase.

### In scope
- Inspect the current application routes, existing design/template responsibilities, auth ownership model, Supabase migrations, generated database types, and relevant frontend data-access call sites.
- Read-only inventory of live application tables, columns, constraints, indexes, grants, RLS policies, triggers, functions, views, Storage buckets, and Storage policies.
- Compare live objects with every repository migration and the generated TypeScript database types.
- Record verified event/organiser groundwork separately from event-management functionality that does not yet exist.
- Identify unresolved object provenance, migration-history drift, access-control gaps, and migration prerequisites.
- Update Section 18 of `DESIGN_SYSTEM.md` so its product direction and audit snapshot match verified current facts.
- Record a safe reconciliation plan and explicit gates for the first event-feature migration.

### Explicit exclusions
- No SQL DDL/DML, migration application, schema mutation, grants, policy changes, Storage changes, or generated-type changes.
- No event frontend implementation, route changes, navigation changes, payment integration, registration flow, or production deployment.
- Do not assume the origin of live event objects where repository history does not establish it.
- Do not replay historical migrations or create a migration baseline by guessing.

### Completion criteria
- Documentation no longer claims that live event/organiser tables or the event-covers bucket are absent.
- The distinction between database groundwork and implemented user-facing event functionality is explicit.
- Every material audit finding is grounded in the live project or a named repository file.
- Unresolved provenance and security questions are clearly marked as blockers for implementation.
- The work remains on `feat/design-mode-ui-refresh` and is not merged to production.

## Event platform Stage 0 continuation — function, grants, and provenance review

### Objective
Continue the read-only reconciliation after the initial catalogue inventory. Produce a durable object-by-object record of the live application schema, compare function permissions and application call sites with repository migrations, and document the exact migration-recovery blockers.

### In scope
- Inspect definitions, owners, security mode, search paths, execution grants, and known application call sites for public application functions and auth-related triggers.
- Compare actual live function execution privileges with the grants declared by repository migrations.
- Review public application-table grants independently of RLS policies, including the auth identity unlink audit table.
- Review schema-level grants, application-table RLS enablement, policies, Storage bucket configuration, and Storage object policies.
- Search the tracked branch history and migration directory for provenance of live-only event, organiser, and auth audit objects.
- Add `supabase/audits/2026-12-30-event-platform-schema-reconciliation.md` as the object-by-object reconciliation artifact.
- Update Section 18 of `DESIGN_SYSTEM.md` with the verified function, grant, policy, provenance, and security-advisor findings.

### Explicit exclusions
- No production SQL changes, grants, function changes, RLS changes, Storage changes, auth settings changes, or migration-history changes.
- Do not create a Supabase branch or project without checking its cost and obtaining the user's explicit agreement where a charge applies.
- Do not regenerate application types or alter auth RPC call sites during this audit.
- Do not classify live-only objects as dashboard-created or manually-created without evidence.

### Completion criteria
- Every public application table and relevant function has a documented source/provenance classification and observed access model.
- The live-versus-repository function grant mismatches and affected frontend call sites are recorded.
- Security advisor findings are separated into confirmed exposure, intentional public API, and needs-validation categories.
- A migration baseline strategy is proposed without claiming it has been tested in an isolated database.
- Production remains untouched; Stage 0 remains open until isolated baseline validation and explicit review are complete.
