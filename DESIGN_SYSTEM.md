# Dummmy Design System & Component Standards

**Status:** Product-wide design and implementation standard  
**Applies to:** Every page, route, dashboard, editor, generator, modal, form, and shared interaction  
**Primary objective:** A coherent, reusable interface with no duplicated component patterns or unapproved visual systems.

This document is the design contract for future Dummmy development. New work must extend the existing system rather than introduce unrelated styles, component libraries, fonts, icon sets, or interaction patterns.

---

## 1. Product scope

The design system covers the entire product:

| Area | Scope |
|---|---|
| Public website | Navigation, hero, feature sections, calls to action, footer |
| Explore | Template discovery, categories, search, filters, template grids |
| Create | Design creation, canvas workspace, editor tools, properties |
| Published designs | Public previews, sharing, engagement, downloads |
| Generator | Image uploads, placeholders, editing, generation, downloads |
| User dashboard | Profile, created designs, statistics, management |
| Admin dashboard | Overview, user management, template management |
| Authentication | Login, registration, password recovery |
| Global interface | Navigation, notifications, dialogs, menus, loading and error states |

The editor and generator are distinct product experiences. They may share primitives, tokens, and design-model logic, but their different workflows should not be forced into one oversized component.

## 2. Design principles

1. Consistency before novelty.
2. Reuse before creating a new component.
3. Design tokens before hardcoded values.
4. Clear hierarchy before decoration.
5. Functional simplicity before unnecessary complexity.
6. Responsive behaviour from the beginning.
7. Light and dark themes receive equal attention.
8. Every interactive element has complete interaction states.
9. Extend the existing design language; do not introduce a foreign visual system.
10. Preserve working functionality during scoped visual changes.

The desired result is polished, modern, premium, and intentional—not excessively rounded, colourful, oversized, cluttered, or generic.

## 3. Existing project foundation to preserve

The current project foundation includes:

- **Typography:** Inter is the application interface font.
- **Brand accent:** Blue is the established primary/accent colour.
- **Themes:** Light and dark theme tokens are defined in `src/index.css`.
- **Corner radius:** The existing base radius is 12px.
- **Styling:** Tailwind CSS, shadcn/ui, and Radix UI are already part of the project.
- **Icons:** Retain the existing `lucide-react` icon system.
- **Animation:** Framer Motion is already available.

Treat these as the starting point, not as permission to replace or duplicate the existing foundation. Before changing tokens or architecture, inspect the current implementation and reconcile it with this document. In particular, resolve any drift between CSS semantic tokens and Tailwind palette values so there is one authoritative source of truth.

Do not assume every component or file path described below already exists. Audit first, then consolidate incrementally.

## 4. Colour system

Use semantic design tokens as the source of truth. Existing CSS variables in `src/index.css` should be retained and rationalised rather than bypassed.

| Semantic token | Purpose |
|---|---|
| `--background` | Main application background |
| `--foreground` | Main text |
| `--card` | Card surfaces |
| `--card-foreground` | Text on cards |
| `--primary` | Brand blue and primary actions |
| `--primary-foreground` | Text/icons on primary surfaces |
| `--secondary` | Secondary surfaces and controls |
| `--muted` | Subdued surfaces |
| `--muted-foreground` | Secondary text and metadata |
| `--accent` | Subtle accent/selected interaction surfaces |
| `--destructive` | Destructive actions and errors |
| `--border` | Borders and separators |
| `--input` | Input borders |
| `--ring` | Keyboard focus indicator |

### Colour application

- Blue is the brand accent. Use it for primary actions, active navigation, selected controls, important links, and focus accents—not as a background for every section.
- Neutral surfaces should carry most of the interface.
- Success, warning, error, and information colours are semantic. Use them only to communicate a real status.
- Avoid random coloured cards, unnecessary coloured borders, and decorative gradients as default treatments.
- Maintain readable contrast in both themes.
- Dark mode must use deliberate dark surface, text, border, and interaction tokens. Do not implement it by simply inverting colours.
- Do not add arbitrary hex values to individual components when a semantic token is appropriate.

### Theme parity

Every shared component must be checked in light and dark mode, including hover, focus, selected, disabled, loading, validation, and overlay states. Theme changes must not reduce contrast or make borders, icons, placeholders, or muted text disappear.

## 5. Typography

**Primary interface typeface: Inter.**

Use Inter consistently across navigation, dashboards, forms, cards, dialogs, tables, and buttons. Existing artwork or user-created design content may use its own typefaces where that is part of the design product. Do not use those decorative typefaces as competing application UI fonts.

### Type scale

| Element | Target size | Weight |
|---|---:|---:|
| Homepage hero heading | 48–64px | 600–700 |
| Page heading | 28–32px | 600 |
| Section heading | 20–24px | 600 |
| Card heading | 16–18px | 600 |
| Body text | 14–16px | 400 |
| Supporting text | 13–14px | 400 |
| Form label | 12–13px | 500 |
| Small metadata | 11–12px | 400–500 |
| Button text | 13–14px | 500–600 |

### Typography rules

- Use consistent line heights and a clear hierarchy.
- Use weight and size to establish hierarchy rather than introducing more font families.
- Avoid oversized headings in dashboard and utility interfaces.
- Avoid excessive uppercase text and bolding entire paragraphs.
- Keep text contrast accessible in both themes.
- Statistics may be prominent, but must not overwhelm surrounding content.
- Allow text to wrap naturally; avoid clipping or arbitrary fixed heights for text containers.

## 6. Spacing system

Use a 4px base spacing grid. Prefer the established Tailwind spacing scale and shared tokens over arbitrary values.

**Standard spacing values:** 4, 8, 12, 16, 20, 24, 32, 40, 48, and 64px.

### Spacing by component

| Component/context | Target spacing |
|---|---:|
| Small button horizontal padding | 8–12px |
| Standard button horizontal padding | 12–16px |
| Large button horizontal padding | 16–20px |
| Input horizontal padding | 12–14px |
| Form label to input | 8px |
| Form section spacing | 20–24px |
| Standard card padding | 16–20px |
| Large card padding | 24px |
| Modal padding | 24px |
| Navigation item gap/padding | 8–12px |
| Dashboard section gap | 24–32px |
| Card grid gap | 16–24px |
| Desktop page gutter | 24–32px |
| Mobile page gutter | 16–20px |

These are targets, not rigid constraints when content or accessibility requires more room. Identical component types should use identical spacing values across the product.

## 7. Corner radius, borders, and elevation

The existing 12px base radius is the foundation.

| Element | Target radius |
|---|---:|
| Small badges | 6px |
| Small controls | 8px |
| Inputs | 8–10px |
| Standard buttons | 8–10px |
| Standard cards | 12px |
| Large cards | 16px |
| Modals | 16px |
| Dropdowns/popovers | 10–12px |
| Image previews | 8–12px |
| Avatars | 50% |
| Pills | 9999px |

Rules:

- Rounded does not mean excessively rounded.
- Reserve full pill shapes for badges, tags, avatars, and controls that genuinely need them.
- Use subtle borders and restrained shadows.
- Do not add shadows and borders to every nested element.
- Use consistent elevation levels for menus, popovers, drawers, and modals.
- Avoid one-off radius values where a shared token exists.

## 8. Reusable component library

Build a central component collection. Pages should compose shared components instead of implementing their own versions of common UI patterns.

### A. Foundation and layout

- `Container`
- `PageHeader`
- `SectionHeader`
- `Section`
- `Divider`
- `Stack`
- `Inline`
- `ResponsiveGrid`
- `EmptyState`
- `LoadingState`
- `ErrorState`

These establish predictable page structure, spacing, and content alignment.

### B. Navigation

- `MainNavigation`
- `MobileNavigation`
- `DashboardSidebar`
- `DashboardHeader`
- `Breadcrumbs`
- `NavigationItem`
- `UserMenu`
- `NavigationDropdown`

Navigation components must share dimensions, icon sizing, spacing, active states, keyboard behaviour, and responsive rules.

### C. Buttons

Maintain one button system with variants:

- Primary
- Secondary
- Outline
- Ghost
- Destructive
- Link
- Icon-only

Each appropriate variant should support small, medium, and large sizes plus hover, focus, active, disabled, and loading states. Do not create a new button implementation just because one page needs a different colour or size.

### D. Forms

- `Input`
- `Textarea`
- `Select`
- `Checkbox`
- `RadioGroup`
- `Switch`
- `SearchInput`
- `FileUpload`
- `FormField`
- `FormSection`
- `FormError`
- `FormDescription`

Form components must share label placement, spacing, borders, focus treatment, validation, disabled behaviour, and error messaging.

### E. Cards

Maintain a small set of standard card variants:

- **Standard card:** General content container with consistent padding, surface, border, and restrained elevation.
- **Statistic card:** Label, prominent value, and optional trend/context.
- **Preview card:** Preview image or artwork, title, and supporting metadata.
- **Interactive/selectable card:** Clear hover, focus, and selected states.

Additional variants should be introduced only when a genuine product requirement cannot be met by these foundations. Card content should follow a predictable vertical structure. Avoid arbitrary coloured card backgrounds.

### F. Overlays and feedback

- `Modal`
- `ConfirmationDialog`
- `Drawer`
- `Popover`
- `DropdownMenu`
- `Tooltip`
- `Toast`
- `AlertDialog`

Requirements:

- Consistent overlay backgrounds, widths, padding, radius, and elevation.
- Clear close controls and sensible focus management.
- Correct stacking and z-index conventions.
- No browser-native alert or confirm popups.
- Mobile drawers and dialogs must respect safe areas and viewport height.
- Dark mode must be fully supported.
- Destructive actions require clear labels and appropriate confirmation.

### G. Data and status

- `DataTable`
- `TableHeader`
- `TableRow`
- `TableCell`
- `Pagination`
- `FilterBar`
- `StatusBadge`
- `Avatar`
- `AvatarGroup`
- `StatCard`
- `ActivityItem`

Tables must have consistent row density, typography, alignment, empty states, loading states, and a deliberate mobile presentation.

### H. Product-specific components

**Editor**
- `CanvasStage`
- `CanvasToolbar`
- `CanvasElement`
- `ShapeRenderer`
- `TextProperties`
- `ImageProperties`
- `BackgroundSelector`
- `LayerPanel`

**Templates**
- `TemplateCard`
- `TemplateGrid`
- `TemplatePreview`

**Generator**
- `ImagePlaceholder`
- `ImageUploader`
- `GeneratorToolbar`
- `DownloadAction`
- `ShareDialog`

These components should be reusable without collapsing distinct editor and generator workflows into one complicated component. Keep domain-specific behaviour in the appropriate feature area and share only genuine common primitives.

## 9. Component dimensions and alignment

| Component | Target dimension |
|---|---:|
| Small button | 32px height |
| Standard button | 40px height |
| Large button | 48px height |
| Standard input | 40px height |
| Large input | 48px height |
| Icon button | 36–40px |
| Main navigation | 64–72px |
| Dashboard sidebar | 240–260px |
| Avatar | 32–40px |
| Small badge | 22–26px |

Dimensions may grow when labels, touch targets, content, or accessibility require it.

### Alignment rules

- Page titles align consistently with their content containers.
- Card content follows a predictable vertical structure.
- Buttons in the same action group share heights and alignment.
- Form labels align consistently, normally left.
- Icons and accompanying text are vertically centred.
- Table columns use intentional, consistent alignment.
- Numeric values align consistently and should use tabular figures where useful.
- Dashboard grids maintain consistent card sizing where appropriate.
- Do not centre content that should naturally be left-aligned.
- Avoid arbitrary fixed heights that clip content.

## 10. Grid and responsive behaviour

Use a predictable responsive layout, adapting to available width and content:

| Viewport | Typical layout |
|---|---|
| Small mobile | 1 column |
| Large mobile | 1–2 columns |
| Tablet | 2 columns |
| Desktop | 3–4 columns |
| Wide desktop | Up to 4–5 columns where content permits |

Requirements:

- No horizontal overflow.
- No clipped modal or popover content.
- No overlapping fixed navigation.
- No oversized mobile typography.
- Icon-only controls must have accessible names and usable touch targets.
- Tables need a deliberate mobile layout, not accidental overflow.
- Canvas controls must be usable on touch devices.
- Navigation should adapt intentionally rather than simply shrink.
- The canvas must preserve the design's dimensions and aspect ratio; never distort artwork to fit the viewport.

## 11. State management and interaction standards

Use clear state ownership. Do not duplicate global state unnecessarily.

### Global state

- Authentication: shared authenticated-user/session state.
- Theme: centralised light/dark preference.
- Navigation: current route and active navigation.
- Notifications: consistent notification system.
- Server data: TanStack Query for fetching, caching, and mutations.
- Overlay state: controlled dialogs, drawers, and menus where shared coordination is needed.

### Local and feature state

- Local React state for temporary component interactions.
- Existing editor state logic for canvas editing, selection, properties, and history.
- Generator feature state for selected template, uploaded images, placeholder mappings, upload progress, and downloads.
- Admin feature state for active section, search, filters, selection, confirmation, and operation results.
- Preserve existing session-storage persistence for generator image mappings where currently used.

Supabase remains responsible for persistent backend data. Do not move server state into ad-hoc component state or introduce a second server-state solution.

Every asynchronous action must communicate loading, success, and failure. Forms must prevent accidental duplicate submissions where appropriate. State transitions must not leave stale UI or misleading success messages.

## 12. Motion and interaction

Use the existing Framer Motion foundation where motion adds clarity.

| Interaction | Target duration |
|---|---:|
| Button hover/focus feedback | 120–180ms |
| Dropdown | 150–200ms |
| Modal | 180–250ms |
| Drawer | 200–300ms |
| Page transition | 200–300ms |

Rules:

- Motion should be subtle, purposeful, and consistent.
- Avoid bouncing, decorative animated backgrounds, and unnecessary entrance animations.
- Do not let animation interfere with canvas editing or direct manipulation.
- Respect reduced-motion preferences.
- Provide immediate feedback for user actions.

## 13. Suggested component architecture

Use this as an organisational direction, not a mandate to blindly move files or break imports. Audit the existing structure first and make changes incrementally.

```text
src/
├── components/
│   ├── ui/             # Shared primitives and shadcn/ui extensions
│   ├── layout/         # Navigation, page shells, headers
│   ├── shared/         # Empty, loading, error, and common content states
│   ├── editor/         # Editor-specific components
│   ├── generator/      # Generator-specific components
│   └── templates/      # Template discovery and preview components
├── pages/              # Route-level page composition
├── hooks/              # Reusable hooks
├── contexts/           # Shared application contexts
├── integrations/       # Supabase and external integrations
├── lib/                # Utilities and shared helpers
├── types/              # Shared TypeScript types
└── styles/
    └── design-tokens.css
```

Keep feature-specific logic close to its feature where appropriate. Avoid circular imports and avoid turning the shared UI folder into a home for unrelated business logic.

## 14. Rules against unapproved or foreign introductions

The following are standing constraints:

- Do not introduce another font without approval.
- Do not introduce another icon library.
- Do not introduce another component framework.
- Do not introduce arbitrary colours in individual components.
- Do not introduce arbitrary radius or spacing values where tokens exist.
- Do not duplicate buttons, cards, inputs, dialogs, or navigation patterns.
- Do not create separate styling systems for individual pages.
- Do not change working functionality during visual-only tasks.
- Do not install dependencies unnecessarily.
- Do not change database schemas or backend behaviour for purely visual tasks.
- Do not refactor unrelated areas as part of a scoped request.
- Do not replace existing components simply because a new library offers an alternative.

**Preferred approach:** extend existing shadcn/ui and Radix-based components, use Tailwind and the established semantic tokens, and retain lucide-react for icons. Any genuinely necessary exception must be explained and approved before it becomes a new project-wide pattern.

## 15. Definition of done

A reusable component is not complete merely because it looks correct in one screenshot.

- [ ] Uses established design tokens.
- [ ] Works in light mode.
- [ ] Works in dark mode.
- [ ] Responsive on mobile, tablet, and desktop where applicable.
- [ ] Includes hover, focus, active, and disabled states where applicable.
- [ ] Includes loading, empty, validation, and error states where applicable.
- [ ] Supports keyboard interaction and accessible naming.
- [ ] Uses consistent typography, spacing, alignment, and radius.
- [ ] Does not duplicate an existing component.
- [ ] Can be reused without rewriting its internals.
- [ ] Preserves existing functionality.
- [ ] Has been checked against relevant routes and interaction flows.

## 16. Implementation order

Adopt the system progressively. Do not rebuild the application just to introduce a design system.

1. **Audit:** Inspect existing components, styles, routes, and tokens. Identify duplicates, inconsistencies, and existing patterns worth preserving.
2. **Foundation:** Consolidate colours, typography, spacing, radii, elevation, and responsive breakpoints.
3. **Core components:** Standardise buttons, inputs, cards, badges, dialogs, dropdowns, and navigation.
4. **Layout components:** Standardise page containers, dashboard layouts, headers, and grids.
5. **Product components:** Standardise template cards, canvas tools, uploaders, and generator components.
6. **Page integration:** Apply shared components to existing pages without changing business logic.
7. **Verification:** Test responsive behaviour, both themes, interactions, and existing functionality.

For each task, keep the change scoped, inspect affected dependencies, and avoid unrelated refactors. Prefer a focused commit with a clear message.

---

## Final standard

When a new button, card, modal, form, navigation item, or other common interface element is needed anywhere in Dummmy, use the established Dummmy component. Do not invent its appearance again on each page.

**One product. One design language. One reusable component system. No unapproved foreign patterns.**

## 17. Loading, tab-return, and application continuity

### Product requirement

Dummmy should behave like a persistent single-page application during an ordinary browser session. Switching to another tab, minimizing the browser, or returning to the same tab must not deliberately trigger a document navigation or reset the active route and in-memory interface state.

### Required behaviour

- Do not use full-page navigation or `window.location.reload()` for ordinary in-app navigation, tab visibility changes, or routine data refreshes.
- Keep the existing React application mounted during ordinary tab switches and browser minimization; use React Router navigation for internal routes.
- Do not treat browser focus/visibility as a reason to refetch every query or remount every page. Refresh only data that is stale or explicitly requires revalidation.
- Configure TanStack Query defaults deliberately: avoid immediate refetches caused solely by returning focus, use a sensible stale-time policy for non-volatile data, and preserve explicit refresh paths for data that must be current.
- Keep Supabase authentication session persistence intact. Avoid duplicate session initialization work and avoid redirecting unless an actual OAuth return flow requires it.
- If the browser or operating system discards a tab under memory pressure, restore the current route and recoverable user work where the existing feature already supports persistence. Do not promise that the browser can never discard a tab.
- Keep loading indicators local to the data or component being refreshed. Do not replace the entire application shell with a blocking loader when only one section needs data.
- Do not add a service worker, PWA installation flow, new persistence library, or dependency as part of this repair.

### Scope boundaries

This is a focused application-continuity and loading-behaviour repair. Preserve all existing routes, authentication behaviour, editor/generator workflows, realtime updates, database contracts, and visual design. Do not introduce new product features, backend changes, schema changes, or unrelated refactors.

### Definition of done

- [ ] Returning to a still-live tab does not cause a document reload or route reset.
- [ ] Returning focus does not trigger unnecessary blanket refetches.
- [ ] Authenticated sessions remain valid and do not briefly expose incorrect signed-out UI.
- [ ] Existing editor/generator work remains intact during ordinary tab switches.
- [ ] Required live data can still refresh through explicit or appropriately scoped mechanisms.
- [ ] Browser tab discard is handled as a recovery case, not confused with ordinary focus changes.
- [ ] Existing routes and core interactions remain unchanged.
- [ ] Build and lint pass, and the relevant tab-return scenarios are manually verified where browser testing is available.
- [ ] No database, dependency, deployment, or unrelated UI changes are included.


---

## 18. Event platform expansion: product and architecture scope

### Product direction

Dummmy is an event management platform. Event creation, publishing, discovery, registration, ticketing, attendee management, check-in, and event oversight form the primary product experience. The Creative Studio, DP creation, and design templates are integrated supporting capabilities that remain optional and independently usable.

The event platform is a distinct product domain from design templates. A template or published DP may optionally be used as an event's visual asset or starting point, but it is not itself an event, ticket, registration, order, payment, or attendee record. Neither event management nor DP creation may require the other, and neither should require a separately created organisation.

### Existing application boundaries and constraints

- The current frontend routes are `/`, `/signin`, `/signup`, `/forgot-password`, `/reset-password`, `/create`, `/edit/:slug`, `/dashboard`, `/admin`, `/explore`, `/dp/:slug`, and `/template/:slug`.
- The current `/dashboard` is the user's template/design dashboard. `/explore` is the public template/design gallery. Neither is an event-management dashboard or event-discovery page.
- No event-specific frontend routes, event data-access layer, ticketing UI, registration flow, attendee management UI, or check-in UI were found in the inspected application tree. Event management is not yet implemented as a user-facing product capability.
- Existing template records include fields such as `event_name` and `registration_link`. These must not be repurposed as the event data model.
- Preserve the existing design editor, generator, template gallery, published designs, authentication, and template dashboard while adding event-specific experiences separately.

### Read-only backend audit snapshot — 30 December 2026

This snapshot reflects a read-only inspection of the connected Supabase project `Dummy` (`ugwrndjpzzfgmklijdjy`) and branch `feat/design-mode-ui-refresh`. Counts are point-in-time observations, not application guarantees.

**Live public schema**

The live public schema contains five application tables:

- `templates` — existing design/template data.
- `profiles` — account profile data, including email and username.
- `auth_identity_unlink_audit` — identity unlink audit records.
- `organizers` — organiser identity, display name, unique slug, and timestamps. Its primary key references `auth.users(id)`.
- `events` — event identity and configuration. Its `organizer_id` references `organizers(id)`.

The live `organizers` table contained one row and the `events` table contained two rows at the time of inspection; both events were drafts. These records prove that some database groundwork exists, not that event management is implemented in the frontend.

The current `events` table includes:
- Identity and ownership: `id`, `organizer_id`, `slug`, optional `custom_slug`.
- Content: `title`, optional `summary`, `description`, `category`, and `cover_image_url`.
- Lifecycle and discovery: `status` (`draft`, `published`, `paused`, `cancelled`, `archived`), `visibility` (`public`, `unlisted`, `invite_only`), and `published_at`.
- Schedule: `starts_at`, `ends_at`, and `timezone` (default `Africa/Lagos`).
- Location: `location_type` (`in_person`, `online`, `hybrid`), `venue_name`, `venue_address`, `city`, and `country_code`.
- Audit timestamps: `created_at`, `updated_at`.

The live event schema has useful constraints and indexes for title/summary lengths, date ordering, allowed lifecycle and visibility values, location types, slug format and uniqueness, organiser event listing, public discovery, and custom route slug uniqueness. A trigger updates timestamps; an event route-slug trigger prevents collisions between generated and custom slugs.

No ticket-type, inventory, registration, attendee, order, payment, refund, issued-ticket, or check-in tables were found. No public views were found in the inspected schemas.

**Storage**

- A public Storage bucket named `event-covers` exists.
- Its configured maximum file size is 5 MiB; allowed MIME types are JPEG, PNG, WebP, and AVIF.
- Authenticated Storage object policies constrain upload/update/delete/read operations to a path containing the caller's user ID and an event ID owned by that user.
- Because the bucket is configured as public, object retrieval through its public URL is publicly accessible by design; the object SELECT policy is not a privacy boundary for public-bucket downloads. Confirm that public cover images are the intended asset type before relying on this configuration.
- The Storage policies expect an event row to exist before the cover object is uploaded. Event creation and upload sequencing must respect that dependency.

**Grants and row-level security**

- RLS is enabled on the inspected application tables.
- `events` and `organizers` currently grant browser-facing `SELECT` to `anon` and `authenticated`, but no browser-facing `INSERT` or `UPDATE` grants were present. Owner/admin write policies exist, but RLS policies do not grant SQL privileges; client-side event creation/editing is therefore not ready through the Data API.
- Event reads are permitted to the owning organiser/admin and to the public for published events with public visibility. Organiser reads are similarly restricted to the owner/admin or organisers with a published public event.
- The organiser and event insert/update policies compare ownership with `auth.uid()`. The organiser primary key defaults to `auth.uid()`, which is consistent with a one-organiser-profile-per-user foundation. Confirm that this remains the intended ownership model before expanding it to teams or staff.
- The current profile SELECT policy is owner/admin scoped, not the unrestricted `USING (true)` policy described in an earlier audit snapshot. `src/pages/AdminDashboard.tsx` reads the profile list for admin user statistics; any future policy change must preserve that explicitly authorised admin use without exposing email addresses to ordinary users.
- The current template SELECT policy excludes private and soft-deleted templates from public reads while allowing owner/admin access. An earlier broad public-read policy was removed by `202612130001_secure_template_visibility_and_trash_purge.sql`. Do not reintroduce it.
- Template policies still include overlapping owner/admin and legacy owner policies. PostgreSQL combines permissive policies with OR, so review the complete set when changing them.
- `auth_identity_unlink_audit` has multiple overlapping policies and broad table grants, including grants to `anon`. Its RLS policies are role-scoped, but the grants and complete policy set still require a least-privilege review.
- The current `events` and `organizers` browser roles have only SELECT grants. The `templates` and audit table have broader browser-role grants than their intended application operations appear to require. Treat grants and RLS as separate controls and review both.
- Existing SECURITY DEFINER functions include auth identity/provider helpers, admin checks, template-stat mutation, template trash/restore/purge, and profile creation. Their bodies, search paths, execute grants, caller checks, and public exposure must be assessed individually before changing or reusing them.

**Repository migration and type drift**

- Four SQL migration files exist in `supabase/migrations/`: the initial template/auth migration, profile-table migration, template trash/admin migration, and template visibility/trash-purge security migration.
- The connected Supabase project currently reports an empty migration listing. This does not mean the database is empty or safe to rebuild.
- The repository has no migration that creates the live `organizers` table, `events` table, event-specific route-slug function/trigger, or `event-covers` bucket and policies.
- `auth_identity_unlink_audit` also has no matching repository migration.
- The generated `src/integrations/supabase/types.ts` describes `templates`, `profiles`, and `auth_identity_unlink_audit`, but omits the live `organizers` and `events` tables.
- The origin, intended owner, and deployment history of the live event/organiser objects and event Storage setup are not established by the inspected repository migrations. This remains unresolved and must not be guessed.
- Do not replay repository migrations, mark migrations as applied, drop/recreate live objects, regenerate types from an assumed schema, or mutate production until a reviewed reconciliation plan exists.

**Audit limitations and outstanding verification**

This was a read-only catalogue and policy/grant inspection, not a complete security certification. Before Stage 0 can be closed, inspect all relevant function definitions and execute privileges, schema-level grants and Data API exposure, complete constraint/index definitions, auth-trigger provenance, Storage bucket/object behaviour, and the exact application call sites for any affected RPCs. Establish whether live event objects originated from a Supabase dashboard/manual SQL, another branch, or another deployment source using available project/repository history. If provenance cannot be recovered, record that uncertainty and prepare a baseline from the verified live state without pretending it is historical migration truth.

### Reconciliation plan and implementation gate

1. **Freeze the live schema while auditing.** Do not apply DDL, replay migrations, alter grants/policies, or change Storage configuration during this documentation phase.
2. **Capture an authoritative schema-only snapshot.** Export the relevant live application schema and metadata, including table definitions, constraints, indexes, functions, triggers, grants, RLS policies, Storage bucket configuration, and Storage object policies. Keep secrets and user data out of the snapshot.
3. **Classify every object.** Compare the snapshot with the four repository migrations and generated types. Label each object as repository-managed, live-only with known provenance, live-only with unknown provenance, or Supabase/platform-managed. Do not classify an object as repository-managed merely because its name resembles an existing migration.
4. **Resolve or document provenance.** Check available branch history, deployment records, Supabase project history, and prior change records for the event/organiser schema and Storage setup. If the source cannot be established, preserve that uncertainty and treat the verified live schema as the observed baseline—not as proof of its original migration.
5. **Prepare, review, and test a baseline strategy before applying anything.** Produce a schema reconciliation artifact and proposed migration-history recovery plan. Test the proposed baseline against a disposable Supabase branch/project or equivalent isolated database. Verify that it produces no unintended object drops/recreations and that the resulting schema matches the live snapshot. Only then propose the exact production migration-history operation for explicit approval.

Stage 0 is **not closed** until the full schema snapshot, object provenance classification, migration-history recovery strategy, function/grant review, and security access matrix have been reviewed. The work recorded here is the verified initial audit and documentation correction; it does not authorise a production schema or migration-history change.

### Access-control findings requiring remediation design

- Keep profile email data restricted to the owner and explicitly authorised platform administration. The admin dashboard's profile listing must be accounted for in any access redesign.
- Preserve the current private-template and soft-delete visibility boundary; verify it with anonymous, owner, other-user, and admin test cases.
- Remove unnecessary browser-role table privileges, especially on `auth_identity_unlink_audit`, only after mapping the application's actual call sites and preparing a reversible, tested change.
- Ensure every new event-domain table has RLS enabled, explicit least-privilege SQL grants, and owner/attendee/admin access rules designed before exposure through the Data API.
- Review SECURITY DEFINER functions individually; do not assume that an RLS policy protects a function that bypasses RLS.
- Public event details and public cover imagery must be separated from private attendee contact, payment, and operational data.

### Foundational product domains

The following are conceptual domains, not approval to create tables immediately. Exact table names, columns, constraints, and relationships must be finalised after the migration and schema reconciliation stage.

1. **Events**
   - Organiser ownership and event identity.
   - Title, description, category, cover/branding assets, location or online-event details, timezone, start/end dates, and public URL/slug.
   - Draft, published, cancelled, and archived lifecycle states.
   - Public, unlisted, and private visibility.
   - Publication validation and clear organiser controls.
   - Optional links to existing design templates or published design assets without coupling the event lifecycle to the template lifecycle.

2. **Ticket types and inventory**
   - Free and paid ticket types, with capacity and availability windows.
   - Support for general admission and multiple named tiers such as VIP or early-bird where appropriate.
   - Currency and monetary amounts stored as integer minor units; never use floating-point values for financial amounts.
   - Server-enforced inventory and capacity; concurrent registrations must not oversell available tickets.
   - Ticket availability and sales status must be derived from dates, capacity, and lifecycle rules rather than trusted client values.

3. **Guest-first registration**
   - Attendees must be able to register for free events without creating a Dummmy account.
   - Capture only the information required by the organiser's registration form and event operations.
   - Keep attendee contact and registration data private to the relevant organiser and authorised platform operations.
   - Prevent duplicate or conflicting registrations using explicit, reviewed business rules.
   - Support confirmation, cancellation, and attendee-facing confirmation details.
   - Do not require an account merely to view an event or complete a free registration.

4. **Orders, payments, and refunds**
   - Keep order records, ticket allocations, payment attempts, provider references, and refunds distinct.
   - Payment status must be confirmed by trusted server-side provider verification/webhooks, never by a browser redirect or client-supplied status.
   - Design idempotent payment and webhook handling before accepting live payments.
   - Define supported payment providers, settlement assumptions, fees, currencies, and refund rules before implementing paid ticket checkout.
   - Free registrations must work independently of payment-provider availability.

5. **Tickets and check-in**
   - Issue a unique ticket or admission credential for each confirmed attendee/ticket allocation.
   - QR codes must contain opaque, non-guessable references; do not encode attendee personal data in the QR payload.
   - Check-in must be authorised to event staff, prevent accidental duplicate admission, and record auditable check-in state.
   - Offline check-in, transfer, re-entry, and multi-session admission are not assumed in the first release; assess them separately if required.

6. **Organiser operations**
   - A dedicated organiser dashboard for event creation, publishing, ticket configuration, registration monitoring, and attendee management.
   - Search, filtering, and export of attendee records with access controls.
   - Event-level metrics must be based on authoritative records, not UI-only counters.
   - Team permissions, staff invitations, promotions, automated campaigns, and advanced analytics are later capabilities unless explicitly added to the approved release scope.

### Route and experience boundaries

Add event experiences without changing the purpose of existing routes:

- Public event discovery is a dedicated experience; it does not replace the existing template Explore gallery.
- Event detail is a dedicated public event page; it is not the existing template detail or published-design page.
- Organiser event management is a dedicated dashboard area; it does not overload the current design dashboard.
- Registration and checkout are event-specific flows with their own confirmation, loading, validation, and error states.
- Existing design routes and user workflows remain available and continue to use their current data contracts.

Exact route paths and navigation placement must be checked against the current router and navigation components before implementation.

### Delivery sequence and gates

**Stage 0 — Reconciliation and security baseline (mandatory before feature schema work)**

- Inventory all live tables, columns, indexes, constraints, grants, RLS policies, triggers, functions, views, and storage policies relevant to the application.
- Compare the live schema with every repository migration and generated Supabase type.
- Determine the origin and intended ownership of live objects missing from repository migrations.
- Establish a safe, reviewable migration baseline without dropping, recreating, or blindly replaying live objects.
- Resolve or explicitly scope existing profile and private-template access-control gaps.
- Confirm the Data API exposure and explicit-grant requirements for every new exposed table. Supabase's October 30, 2026 enforcement means new public-schema tables must not rely on automatic Data API grants; see the [Supabase breaking-change notice](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically).
- Regenerate and reconcile TypeScript database types only after the schema contract is established.
- No event feature implementation or production schema mutation is part of this stage unless separately approved.

**Stage 1 — Event foundation**

- Define and implement the event domain and ownership model.
- Implement event draft, preview, publishing, visibility, editing, cancellation, and archive rules.
- Add organiser event creation and management foundations.
- Preserve the current template/design data model and existing routes.

**Stage 2 — Public event experience**

- Build public event discovery, search/filter foundations, and dedicated event detail pages.
- Only published events with the appropriate visibility may appear publicly.
- Respect event timezone, cancellation, capacity, and registration availability in displayed states.

**Stage 3 — Ticket configuration and free registration**

- Create ticket types and enforce capacity.
- Build guest-first registration for free events.
- Create attendee/registration records, confirmation, and organiser attendee views.
- Verify duplicate submission, concurrent capacity, privacy, and authorisation behaviour.

**Stage 4 — Paid ticketing**

- Add order and payment records, provider integration, verified webhooks, idempotency, ticket issuance, and refund handling.
- Do not enable live paid checkout until end-to-end payment verification and reconciliation are complete.

**Stage 5 — Attendee operations**

- Add secure ticket presentation, QR check-in, duplicate-scan handling, check-in audit records, and attendee exports.
- Validate organiser/staff permissions and mobile check-in usability.

**Later scope — Growth and advanced operations**

- Team roles and staff permissions.
- Promotions, discount codes, and group bookings.
- Automated attendee communications.
- Advanced analytics, revenue reporting, and multi-session event operations.

### Security and data-handling requirements

- Enable RLS on every exposed application table and define policies from the actual ownership and access model.
- Use least-privilege SQL grants independently of RLS. Grant only the Data API operations each client role needs.
- Never expose service-role or secret keys to browser code.
- Do not use user-editable auth metadata as an authorisation source.
- Keep attendee contact details, order/payment details, and private event data inaccessible to unrelated users and organisers.
- Do not expose profile email addresses or other personal fields merely to support organiser discovery or attendee lists.
- Use trusted server-side code for payment verification, inventory-sensitive operations, and privileged workflows.
- Avoid public `SECURITY DEFINER` functions unless their need, execution grants, search path, and internal authorisation checks have been explicitly reviewed.
- Index foreign keys and columns used by ownership policies and common event/attendee queries.
- Add auditability for sensitive organiser and administrative actions.

### Definition of done for the event-platform expansion

- [ ] Existing design/editor/generator/template flows continue to work.
- [ ] The event domain is separate from the template domain.
- [ ] Schema, migrations, generated types, grants, RLS policies, and application queries agree.
- [ ] Migration history and live schema have a documented, verified baseline.
- [ ] Public visibility and organiser ownership are enforced by the database, not only by UI filtering.
- [ ] Free registration works without attendee account creation.
- [ ] Capacity and duplicate-registration rules are enforced under concurrent requests.
- [ ] Payment status and paid-ticket issuance are based on trusted provider verification.
- [ ] Attendee personal data is only available to authorised parties.
- [ ] Event pages and organiser tools satisfy the existing Dummmy responsive, light/dark, accessibility, and reusable-component standards.
- [ ] Loading, empty, validation, success, and failure states are complete.
- [ ] Relevant existing and new workflows are verified before release.
- [ ] No unrelated refactors, dependencies, design systems, or route replacements are introduced.

### Scope and release controls

This section defines the architectural direction and delivery gates. It does not authorise immediate production database changes, payment activation, deployment, or implementation of later-stage capabilities. Each implementation step must have a focused scope, update this document first when the scope changes, and be delivered as a reviewable, isolated change.

### Stage 0 continuation — verified function, grants, and provenance review (30 December 2026)

The detailed object-by-object record is maintained in [`supabase/audits/2026-12-30-event-platform-schema-reconciliation.md`](supabase/audits/2026-12-30-event-platform-schema-reconciliation.md). The following findings extend the initial audit snapshot above.

**Project lineage and migration history**
- The current `supabase/config.toml` points to the live `Dummy` project (`ugwrndjpzzfgmklijdjy`), created 26 February 2026.
- Supabase reports zero application migrations for this project, while the repository contains four migrations.
- The first repository connection commit from 6 December 2025 points to a different Supabase project ref (`vwzxqbvgwpfnkcxzvjyn`). This confirms a project-ref change in repository history but does not establish how the current project was populated.
- No tracked migration or searched commit was found for the live `events`, `organizers`, `auth_identity_unlink_audit`, event route-slug function/trigger, or `event-covers` bucket/policies. Their origin remains unknown; do not infer that they were created manually or in the dashboard.
- The three `storage.migrations` records are Storage subsystem metadata, not application migration history.

**Observed application schema and security**
- All five live public application tables (`templates`, `profiles`, `auth_identity_unlink_audit`, `organizers`, `events`) have RLS enabled. No public-schema views were found.
- The live profile SELECT policy is owner/admin scoped, narrower than the old repository migration's `USING (true)`; retain the live privacy boundary and preserve the explicitly authorised admin dashboard profile lookup.
- The `auth_identity_unlink_audit` table has broad `anon` and `authenticated` SQL table privileges despite RLS restrictions. Its overlapping admin policies check `auth.jwt()->>'role' = 'admin'`; verify whether a custom token hook intentionally uses that claim before relying on it.
- The event and organiser INSERT/UPDATE policies exist, but browser roles have SELECT-only SQL grants on those tables. Browser writes therefore remain blocked at the grant layer. Do not grant writes until ownership, admin checks, and RLS tests are reviewed.
- The public `event-covers` bucket allows public-URL retrieval, has a 5 MiB limit and JPEG/PNG/WebP/AVIF MIME allowlist. Owner object policies expect the path structure `[user_id]/[event_id]/...` and an existing owned event row. Confirm that covers are intended to be public assets.

**Function review and concrete grant drift**
- Supabase security checks report two public `SECURITY DEFINER` functions executable by `anon` (`increment_template_stat`, `is_admin()`) and seven executable by `authenticated` (those two plus the five template-trash RPCs). These have different purposes and in-function checks; review individually rather than revoking them indiscriminately.
- `increment_template_stat` is intentionally called by `src/lib/templates.ts` and only increments a named counter by one, but public repeated calls can inflate counters.
- `is_admin()` returns only the current caller's admin status and is used by RLS/privileged template operations. Its hard-coded email-based admin identity remains a design limitation to resolve separately.
- The live `get_provider_for_email(text)` function is executable only by `service_role`, while the repository migration grants `anon` and `authenticated`, and `src/hooks/useAuth.tsx` calls it from the browser. The hook catches the permission error and returns null, so its provider pre-check is currently ineffective.
- Live grants for `is_admin(uuid)`, `has_role(uuid,text)`, `check_email_exists_for_other_user(text,uuid)`, and `cleanup_duplicate_user(uuid,text)` are also narrower than the repository migration grants. No active browser call sites were found for these helpers; keep them privileged unless a verified need emerges.
- The template-trash RPCs are authenticated-only in live state. The live `purge_expired_trash()` checks admin status before platform-wide deletion, and its anon/PUBLIC execution grant was revoked by the December 2026 migration.
- Auth trigger review found `handle_new_user()` on `auth.users` and `prevent_google_link()` on `auth.identities`. The latter contains a hard-coded `user@example.com` exception that needs intent verification. The profile trigger reads auth metadata `username`, while the current signup client sends `full_name`; verify whether another profile update path supplies usernames.
- Leaked Password Protection is disabled in the current Supabase Auth configuration.

**Migration and implementation gate**
- The generated TypeScript types include `templates`, `profiles`, and `auth_identity_unlink_audit`, but omit live `organizers` and `events`. Do not regenerate types from the unreviewed live state.
- A detailed source/call-site/grant matrix and baseline recovery plan are in the reconciliation artifact. The recommended approach is to preserve repository migrations, export the verified application-owned live schema, classify each object, reconstruct a clean baseline in an isolated environment, and only then propose a precise migration-history recovery operation.
- No isolated Supabase branch/project was created. A new branch/project may incur cost and requires explicit cost review and approval.
- **Stage 0 remains open.** The schema/function/grant audit is materially more complete, but provenance, the full retained schema export, security remediation design, and isolated baseline validation are not complete. No production schema, grant, policy, Storage, Auth, or migration-history changes have been made or authorised.
