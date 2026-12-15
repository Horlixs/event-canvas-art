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

Dummmy is evolving from an event-design and template-publishing product into an event creation, discovery, registration, ticketing, and attendee-management platform. This expansion must extend the current product; it must not replace or break the existing design editor, generator, template gallery, published designs, authentication, or user dashboard.

The event platform is a distinct product domain from design templates. A template may be used as an event's visual asset or starting point, but a template is not itself an event, ticket, registration, or attendee record.

### Existing foundation and constraints

The current live application and database audit establishes the following baseline:

- The live public schema currently contains `templates`, `profiles`, and `auth_identity_unlink_audit`.
- The live schema has no dedicated event, ticket type, order, payment, registration, attendee, refund, or check-in tables.
- Existing template records contain fields such as `event_name` and `registration_link`; these must not be repurposed as the event data model.
- Existing Explore, Template Detail, Published Design, and user Dashboard routes have existing template/design responsibilities. Preserve them and add event-specific experiences separately.
- The repository contains historical SQL migration files, but the connected Supabase project currently reports no migration history. The live schema also contains an audit table without a corresponding migration in the repository. This is schema/migration drift and must be reconciled before any new schema migration is applied.
- Existing access-control policies require review before exposing additional personal or event data. In particular, profile reads are currently available to all authenticated users, and template visibility must explicitly respect private-template settings.

Do not infer that an empty migration-history response means the live database is empty or safe to rebuild. Do not replay existing migration files against the live project without a verified baseline and a reviewed reconciliation plan.

### Read-only backend audit snapshot

The following findings were confirmed against the connected Supabase project during the initial Stage 0 review. They are recorded here to prevent future implementation from assuming the repository and live database are already in sync.

**Schema and migration tracking**
- Live public tables: `templates`, `profiles`, and `auth_identity_unlink_audit`.
- Live event/ticketing tables: none.
- Repository migration files present at the time of review: four SQL files under `supabase/migrations/`.
- Supabase migration listing: empty. No migration-tracking tables were found in the inspected `supabase_migrations` or `supabase_internal` schemas.
- `auth_identity_unlink_audit` exists live but has no matching migration file in the repository.
- No public views or Storage buckets were found in the inspected project.
- Existing functions and triggers include auth/profile creation, identity-provider restrictions, template ownership, template timestamps, admin checks, template trash/restore/purge, and template-stat updates. These are part of the existing application contract and must not be recreated or removed casually.

**Access-control findings requiring remediation design**
- `profiles` has an authenticated SELECT policy with an unrestricted `USING (true)` condition. The table includes email addresses. Before tightening this policy, inspect every profile lookup in the application and replace any legitimate cross-user display need with a minimal, non-sensitive profile projection or a narrowly authorised server-side path.
- `templates` has a public SELECT policy that permits every non-deleted row but does not include `is_private = false`. The application gallery filters private templates in its query, but client-side filtering is not an access-control boundary. A known private template slug may therefore remain readable through the Data API.
- Several template policies overlap. PostgreSQL combines permissive policies with OR, so retaining a restrictive policy does not neutralise a broader permissive policy. The complete policy set must be reviewed together.
- `auth_identity_unlink_audit` has RLS enabled but also has broad table grants and multiple overlapping policies. Its intended write/read actors and JWT claim assumptions need verification.
- Multiple public-schema functions are SECURITY DEFINER. Their function bodies, search paths, execution grants, caller checks, and intended public exposure must be reviewed individually. In particular, account-provider lookup and template-stat mutation endpoints deserve an abuse/privacy review before being treated as safe public APIs.

These are audit findings, not permission to modify production. Before remediation, map each affected policy/function to its actual application call sites, prepare a reversible migration, test the expected anonymous/owner/other-user/admin access matrix, and verify the result against the live schema.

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


### Stage 0 — Detailed security review findings (read-only)

The following additional checks were completed against the live project. These findings are a priority for the remediation plan; no function was invoked with destructive arguments and no live object was changed.

**Critical: duplicate-account cleanup RPC**
- `public.cleanup_duplicate_user(uuid, text)` is SECURITY DEFINER and currently executable by the `anon` role.
- Its guard is `IF auth.uid() != target_user_id THEN RETURN false;`. For an anonymous request, `auth.uid()` is NULL; the comparison evaluates to NULL, and a PL/pgSQL `IF` does not enter its branch for NULL.
- The function then checks whether the supplied `target_email` belongs to any other auth user and, if so, deletes the supplied `target_user_id` from `auth.users`. The function does not independently verify that the supplied target email belongs to the target user.
- This creates a potentially destructive unauthenticated account-deletion path. Do not call this RPC from a browser or test it with destructive parameters. Remediation must revoke execution from `PUBLIC` and `anon`, require a non-null authenticated subject, verify the target user's actual email and duplicate relationship inside the function, and retain only the minimum intended caller permission. Validate with a non-destructive role/privilege test and a reviewed transaction-safe test strategy before release.

**High: auth identity/provider enumeration**
- `public.get_provider_for_email(text)` is executable by `anon` and returns the identity provider for a supplied email, enabling account/provider discovery.
- `public.check_email_exists_for_other_user(text, uuid)` is also executable by `anon`, although the migration only explicitly grants it to authenticated users. Its function does not verify that the excluded user ID equals `auth.uid()`.
- Review the login/OAuth UX dependency in `src/hooks/useAuth.tsx`. Preserve legitimate sign-in behaviour while moving provider checks behind a rate-limited, non-enumerating flow or returning indistinguishable responses. Do not simply revoke the functions until the client flow has a compatible replacement.

**High: template privacy and profile privacy**
- The live `templates_select_public` policy is `deleted_at IS NULL OR owner OR is_admin()`. It does not exclude `is_private = true`; the client-side gallery filter is not an access-control boundary. Private template records may be read by anonymous callers when not deleted.
- `profiles_select_authenticated` permits every authenticated user to read every profile row, including email. The existing Admin Dashboard fetches all profiles directly from the browser. Replace this with an admin-authorised access path and retain only the fields the admin workflow needs.
- The live `is_admin()` checks a hard-coded email address, while the audit-table policies check JWT `role = admin`. These are separate admin-authorisation mechanisms and must be reconciled with the actual token-claim configuration before policies are changed.

**High: audit-table grants and policy mismatch**
- `auth_identity_unlink_audit` has RLS enabled, but `anon` and `authenticated` currently hold broad table-level grants, including SELECT, INSERT, UPDATE, DELETE, TRUNCATE, TRIGGER, and REFERENCES. RLS currently limits which rows/operations policies allow, but broad grants are unnecessary and increase the impact of a future policy mistake.
- Its policies rely on a custom JWT `can_insert_audit` claim and `role = admin` claim. The source and trust boundary for those claims have not yet been verified. Keep this table's current behaviour intact until the caller and claim issuance paths are mapped.

**Other SECURITY DEFINER RPC observations**
- `empty_trash()`, `soft_delete_template(uuid)`, `restore_template(uuid)`, and `permanent_delete_template(uuid)` are executable by `anon` through the default PUBLIC function privilege. Their current bodies check for an authenticated user and apply owner/admin checks, but their execution grants should still be least-privilege.
- `increment_template_stat(text,text,integer)` is intentionally callable by anonymous users, but accepts an arbitrary positive increment. The current client sends unit increments. Restrict the increment size and validate the intended public use to prevent counter manipulation.
- `purge_expired_trash()` has already had PUBLIC/anon execution revoked by the latest repository migration and currently returns zero for non-admin callers. Preserve that protection.
- SECURITY DEFINER routines with an empty or explicit `search_path` must be reviewed individually; do not mass-edit function definitions or grants.

**Migration and type reconciliation plan**
1. Preserve the four existing repository migration files as historical artefacts; do not replay them against the live project.
2. Obtain a complete schema/object inventory and compare every table, column, constraint, index, policy, grant, function, and trigger with the four migration files and current generated TypeScript types.
3. Identify the origin and expected lifecycle of `auth_identity_unlink_audit`, including the auth trigger/function or external process that writes it. The inspected trigger inventory did not show a trigger on that table.
4. Establish a reviewed baseline using a non-destructive reconciliation/baselining procedure supported by the project's actual Supabase migration workflow. Do not fabricate historical migration success records or mark files applied until their effects have been proven against the live database.
5. Prepare a separate, forward-only security migration with explicit function EXECUTE revokes/grants, corrected function guards, policy changes, and least-privilege table grants. Keep it separate from event schema creation.
6. Verify with an access matrix for anon, ordinary authenticated user, resource owner, and administrator. Include direct Data API reads/RPC calls, not just UI behaviour.
7. Regenerate TypeScript types from the reconciled schema and verify application compile/type compatibility.
8. Only after this baseline and security gate are accepted should event-domain schema design and implementation begin.

**Release gate:** The critical duplicate-account RPC issue and the private-template/profile data exposure must have an approved, tested remediation plan before event data is introduced. No live remediation has been applied as part of this audit.


**Additional auth-trigger reconciliation finding**
- The first repository migration defines `auth.prevent_duplicate_email_provider()` and installs `prevent_duplicate_email_trigger` on `auth.users`. The live project does not have that function or trigger; the only inspected non-internal trigger on `auth.users` is `on_auth_user_created`.
- The live project instead has `prevent_google_identities` on `auth.identities`, invoking `public.prevent_google_link()`. This function is not represented in the repository migrations and its current body only blocks the literal placeholder email `user@example.com`. It is not a general duplicate-provider or identity-linking protection.
- The live `auth.users` unique email index is partial for `is_sso_user = false`; it is not proof that all SSO/provider combinations are protected by the intended business rule.
- This confirms that migration reconciliation must include auth-schema functions and triggers, not just `public` objects. Do not assume the historical duplicate-email protection migration is active in production.
- The active frontend calls `get_provider_for_email` during sign-in, sign-up, and password-reset flows. That dependency must be replaced with a non-enumerating flow before revoking its public access. The unused `check_email_exists_for_other_user` and `cleanup_duplicate_user` RPCs have no call sites in the repository and should not retain client-role execution merely because an old migration granted it.


### Stage 0 — Security remediation status update (2026-12-13)

**Completed: narrowly scoped RPC execution revocation**
- Production project `ugwrndjpzzfgmklijdjy` was rechecked before the change; the exact live signatures were `public.cleanup_duplicate_user(uuid, text)` and `public.check_email_exists_for_other_user(text, uuid)`.
- Applied direct SQL revokes for `PUBLIC`, `anon`, and `authenticated` on both functions. `service_role` and the database owner retain execution.
- Post-change privilege verification confirms `anon` and `authenticated` cannot execute either function, while `service_role` and `postgres` can.
- The change is recorded in `supabase/migrations/202612130002_revoke_unused_auth_rpc_execution.sql` on the current scope branch.
- This was applied directly because the live project has no migration-history table and the Supabase migration listing is empty. No historical migrations were replayed and no migration-success history was fabricated. The repository migration is a record of the applied SQL, not proof that production migration history is reconciled.

**Follow-up access-control review — read-only**
- The public template policy still allows every non-deleted template row and does not test `is_private`. `getTemplateBySlug` reads templates by slug without a privacy check; the database policy must become the enforcement boundary while preserving owner/admin access to private templates.
- The profiles policy still allows every authenticated user to select every profile row, including email. The only repository profile-table read found is in `src/pages/AdminDashboard.tsx`, where the admin dashboard fetches all profiles directly from the browser. Do not narrow this policy until an admin-authorised replacement data path is implemented and verified.
- The admin dashboard's browser-side gate compares the user email to `VITE_ADMIN_EMAIL` without a fallback, while the auth hook and database `is_admin()` use a hard-coded fallback email. These checks must be unified before introducing admin-only profile access.
- The current `increment_template_stat` caller sends `amount: 1`; the live SECURITY DEFINER function accepts any positive integer. A safe follow-up should constrain the server-side increment to one and keep the three allowed stat names, after confirming all callers.
- The existing trash-management RPCs are used by the application. Their grants should be narrowed to `authenticated` only, preserving owner/admin checks in their bodies; do not revoke their signed-in use.
- The active `get_provider_for_email(text)` call remains in sign-in, sign-up, and password-reset flows. It remains unchanged pending a coordinated non-enumerating auth UX replacement.
- The security advisor still reports additional SECURITY DEFINER/search-path findings and disabled leaked-password protection. These are separate work items and were not changed.

**Release control**
- No other production policies, functions, grants, triggers, or application code were changed in this update.
- The next production DDL batch must be separately scoped and approved. It should be prepared with an access matrix and a migration-baseline strategy before execution.


### Product clarification — existing attendee DP capability (2026-12-13)

The attendee DP (display-picture / event promotional graphic) flow described in the product requirements is an existing Dummmy capability. It is **not** part of the rebuild or ticketing implementation scope.

- Preserve the current DP creation, generated graphic/dialog, download, and social-sharing behaviour.
- Do not replace the existing DP editor/generator, introduce a second DP workflow, or redesign its current experience as part of this expansion.
- When the new registration flow is implemented, connect the existing DP capability at the appropriate post-registration point using the attendee/event context it needs. This is an integration only; any change to the existing DP experience requires a separate, explicit scope decision.
- Ticket issuance and payment verification remain independent of DP generation: a DP is promotional output, not proof of registration, payment, or admission.

The new platform scope therefore focuses on event lifecycle, organiser tools, ticket types/inventory, attendee registration, payment and financial records, QR tickets/check-in, access policies, and optional referral rewards. The existing DP feature remains a preserved product capability.


### Stage 0 — approved security remediation batch (2026-12-13)

The user explicitly authorised a narrowly scoped live-database remediation batch. The approved boundary is limited to:

1. Correct the existing templates_select_public policy so anonymous/public reads are limited to non-private, non-trashed templates, while authenticated owners and admins retain access to their own/private and administrative template workflows.
2. Restrict increment_template_stat(text,text,integer) to exactly one increment per call and the existing supported stat names (views, downloads, shares); preserve anonymous public stat tracking.
3. Revoke PUBLIC and anon execution on empty_trash(), soft_delete_template(uuid), restore_template(uuid), and permanent_delete_template(uuid), while retaining authenticated and service_role execution and the existing function-body owner/admin checks.

No profile policy, admin identity, provider lookup, identity audit table, event schema, payment workflow, or other database object is in this approved batch. No deployment or merge is authorised. Production migration-history reconciliation remains a separate task; do not fabricate historical entries or replay the legacy migration directory.


### Stage 0 — approved security remediation applied and verified (2026-12-13)

The approved live Supabase batch has been applied directly and verified:

- The public templates SELECT policy now exposes only rows with deleted_at IS NULL and is_private = false to the public. Authenticated owners retain access to their own templates, including private/trashed records, and the existing is_admin() branch preserves admin access.
- increment_template_stat(text,text,integer) now rejects any amount other than exactly 1, retains the existing views/downloads/shares allowlist, and retains public execution so anonymous template-stat tracking continues. A rollback-only test confirmed one increment occurs for amount=1 and that amount=2 and an unsupported stat name are rejected.
- empty_trash(), soft_delete_template(uuid), restore_template(uuid), and permanent_delete_template(uuid) now deny anon/PUBLIC execution while retaining authenticated and service_role execution. Existing owner/admin checks inside the functions were not changed.
- Post-change permission checks confirmed anon_execute=false and authenticated_execute=true and service_role_execute=true for all four trash RPCs.
- The migration SQL is recorded in supabase/migrations/202612130003_harden_template_visibility_and_rpcs.sql. It was applied directly because the live project still has no migration history; this repository file is an audit record, not a claim that Supabase migration history was populated.

This batch did not modify profiles, admin identity, get_provider_for_email, auth_identity_unlink_audit, event schemas, payments, or other application functionality. No deployment or merge was triggered. Continue the remaining Stage 0 audit separately before creating event-domain tables.


### Stage 0 — admin/profile and auth-enumeration hardening scope (2026-12-13)

Before event-domain implementation, the next bounded security pass covers only the existing admin/profile and authentication surfaces:

1. Narrow profiles SELECT access to the signed-in user's own row or the existing database-recognised administrator. Preserve the existing admin dashboard's all-user profile view for that administrator.
2. Make the frontend admin route/menu checks use one shared useAuth().isAdmin decision, rather than independently comparing VITE_ADMIN_EMAIL. The existing administrator identity remains unchanged in this pass; no new role-management system or additional administrators are introduced.
3. Remove the client dependency on get_provider_for_email(text) and replace provider-specific account-existence/provider messages with generic authentication responses. Sign-up and password-reset responses must not disclose whether an email exists or which provider it uses. Keep Google and email/password sign-in paths intact.
4. After verifying there are no remaining application call sites, revoke client-role execution of get_provider_for_email(text). Keep the existing database admin predicate available where RLS policies require it. Review unused parameterised role-check RPCs separately for public enumeration exposure.

Implementation boundaries:
- Expected application files: src/hooks/useAuth.tsx, src/pages/AdminDashboard.tsx, src/pages/HomePage.tsx, plus only auth UI files if their existing response copy needs adjustment.
- Expected database change: the profiles SELECT policy and, only after call-site verification, grants for the unused provider-lookup RPC and unused parameterised role-check RPCs.
- Do not change admin identity, user profile creation, profile columns, OAuth configuration, password policy, or existing DP/design-editor functionality.
- No event tables, ticketing/payment changes, deployment, production release, or PR merge are included.
- Verify the profile access matrix (anonymous: none; authenticated non-admin: own row only; current admin: all profiles), admin route consistency, and generic sign-up/sign-in/reset responses before considering this pass complete.


### Stage 0 — admin/profile and auth-enumeration hardening applied (2026-12-13)

The scoped admin/profile and authentication hardening pass has been applied to the live database and the active scope branch.

Database:
- The profiles SELECT policy now applies only to authenticated users and permits either the user's own profile row or the existing database-recognised administrator.
- All table privileges were revoked from anon on public.profiles. The existing authenticated update-own policy remains unchanged.
- Client execution was revoked for get_provider_for_email(text), has_role(uuid,text), and is_admin(uuid). No application call sites were found for the latter two RPCs; the provider lookup call sites were removed from the authentication hook before its grant was revoked.
- is_admin() without arguments remains executable because the public template SELECT policy relies on it for anonymous/public template reads. The database admin identity and predicate were not changed.

Application:
- Sign-in no longer performs an email-provider lookup; invalid credentials are returned without disclosing provider ownership.
- Sign-up no longer pre-checks whether an email exists or which provider owns it. Duplicate-account errors are normalized to a generic response.
- Password reset no longer checks or reveals the account's provider; the existing reset-email flow remains.
- OAuth callback errors now use generic authentication wording.
- Sign-up confirmation copy is non-enumerating.
- AdminDashboard and HomePage now consume the shared useAuth().isAdmin value instead of maintaining separate email comparisons. The existing configured admin email remains unchanged.

Verification:
- RLS test as a non-admin authenticated user returned exactly one visible profile row.
- RLS test as the existing administrator returned all 300 profile rows.
- Verified profiles SELECT policy is TO authenticated and includes own-row/admin predicates.
- Verified anon has no table privileges on profiles.
- Verified get_provider_for_email(text), has_role(uuid,text), and is_admin(uuid) deny anon/authenticated execution; is_admin() retains the required grants.
- Repository search confirmed no remaining application call sites for the retired provider lookup.

Migration record:
- Applied SQL is recorded in supabase/migrations/202612130004_harden_profile_access_and_auth_rpcs.sql. It was applied directly because the live project has no migration history; this file does not represent a populated migration history.

This pass does not introduce role management, change the current administrator identity, alter OAuth provider configuration, or touch event schemas, payments, or the existing DP/design-editor features. No deployment, merge, or production release was triggered.


### Stage 0 — remaining advisor findings and next review boundary (2026-12-13)

A post-change Supabase Security Advisor review reports the following remaining items:

- handle_new_user() and prevent_google_link() are SECURITY DEFINER trigger functions but still have default client EXECUTE grants. Their live triggers are attached to auth.users and auth.identities respectively; no application RPC call sites were found. Proposed next step: revoke PUBLIC/anon/authenticated EXECUTE while preserving trigger operation and owner/service access, after a focused trigger regression check.
- prevent_google_link() and set_template_user_id() have mutable search_path settings despite SECURITY DEFINER execution. update_updated_at_column() is invoker but also has a mutable search_path. Proposed next step: set explicit safe search paths and schema-qualify any referenced objects without changing trigger behavior.
- The advisor also flags increment_template_stat() and is_admin() as anonymous SECURITY DEFINER endpoints. Both remain intentionally available: anonymous template-stat tracking is an existing feature, and the public template SELECT policy invokes is_admin() to preserve admin filtering. Do not revoke these without redesigning the relevant public behavior.
- Leaked-password protection is disabled in Supabase Auth. This is a project Auth setting, not a SQL change, and needs separate review/approval before changing it.
- Other authenticated SECURITY DEFINER functions are still reported. Review individually; do not mass-revoke functions that the existing dashboard uses.

No changes for these remaining findings were made in this pass. The next production batch should be limited to the two trigger-only function ACLs and safe search_path hardening, with the Auth leaked-password setting handled separately.


### Stage 0 — trigger-function hardening scope (2026-12-13)

The next approved security pass is limited to the four existing trigger functions and their existing triggers:

- public.handle_new_user() on auth.users
- public.prevent_google_link() on auth.identities
- public.set_template_user_id() on public.templates
- public.update_updated_at_column() on public.templates

Planned changes:
1. Revoke direct EXECUTE from PUBLIC, anon and authenticated on handle_new_user() and prevent_google_link(). Preserve owner/service-role execution as appropriate. PostgreSQL trigger invocation does not depend on the invoking client role having EXECUTE on the trigger function; verify the attached triggers remain enabled.
2. Pin all four function search paths to the empty path. Fully qualify every non-built-in reference (including public.profiles and auth.uid()) so function behavior is independent of caller-controlled search_path.
3. Do not change trigger conditions, profile creation fields, Google identity checks, template ownership assignment, timestamp behavior, or trigger definitions.
4. Verify function ACLs/search_path and trigger attachment/enabled state after applying. Do not invoke the Google identity trigger directly or simulate user creation in production.

This pass does not touch Auth leaked-password protection, other RPC permissions, event schema, app code, deployment, merge, or production release. The Auth password-protection setting remains a separately scoped review item.


### Stage 0 — trigger-function hardening applied and verified (2026-12-13)

Applied the scoped production changes:

- Revoked PUBLIC, anon and authenticated EXECUTE on public.handle_new_user() and public.prevent_google_link(). Existing postgres ownership and service_role execution remain.
- Set an empty search_path on all four reviewed trigger functions: handle_new_user(), prevent_google_link(), set_template_user_id(), and update_updated_at_column().
- Fully qualified referenced objects/functions under the empty search path (public.profiles, auth.uid(), and pg_catalog.now()).
- Did not change function business logic, trigger conditions, trigger definitions, profile creation fields, Google identity checks, template ownership assignment, or timestamp behavior.
- Left storage.update_updated_at_column() untouched; it is a separate function attached to the Storage objects table and was outside this scope.

Verification:
- anon and authenticated execution are false for handle_new_user() and prevent_google_link(); service_role execution remains true.
- All four reviewed functions now have search_path set to empty.
- All four attached triggers remain present and enabled (tgenabled = O).
- Supabase Security Advisor no longer reports mutable search_path for these four functions. The remaining advisor findings concern intentionally callable application RPCs and disabled leaked-password protection; these are separately scoped and unchanged.
- No production insert/update or auth identity operation was performed to exercise triggers, avoiding test mutations to live user/template data.

Migration record:
- Exact applied SQL is recorded in supabase/migrations/202612130005_harden_trigger_function_execution_and_search_path.sql. It was applied directly because the live project still has no migration history; the repository file is an audit record, not a populated Supabase migration-history entry.

No application code, Auth settings, event schema, DP/design-editor functionality, deployment, merge, or production release was changed.


### Stage 0 — security baseline closeout (2026-12-13)

The approved production security passes are complete for the scoped findings:

- Private template visibility is enforced by RLS.
- Template-stat increments are restricted to one per request and the existing allowlisted stat names.
- Anonymous execution is revoked from the unused trash/auth RPCs; required signed-in trash workflows remain.
- Profile reads are limited to the current user or the existing administrator.
- Frontend administrator checks share the authentication context decision.
- Email-provider enumeration has been removed from application auth flows and the unused lookup RPC is no longer executable by client roles.
- Trigger-only functions have unnecessary client execution grants removed and all four reviewed trigger functions use an empty search_path.

Remaining accepted/deferred items:
- Supabase Auth leaked-password protection is disabled. The connected Supabase organisation is on the Free plan, while current Supabase documentation says this control is available on Pro and above. Do not attempt to enable it or change billing in this scope. Revisit only if the project is upgraded and the user approves the setting change.
- The remaining Security Advisor findings for increment_template_stat() and is_admin() are intentionally callable to preserve public template analytics and the public-template RLS admin predicate. Their current function bodies were reviewed: stat mutation accepts exactly one increment and an allowlisted stat; is_admin() returns only a boolean for the caller's own auth identity.
- Authenticated trash RPCs retain owner/admin checks in their bodies; purge_expired_trash() returns without deleting for non-admin callers. Keep these functions individually reviewed rather than mass-revoking all SECURITY DEFINER functions.
- The current administrator email remains hard-coded in the database is_admin() function. Role-table migration is a later, separately designed task; do not create new admin identities as part of Stage 1.

The live database still has no populated migration history. All 5 security migration files in the repository are audit records of directly applied forward changes, not proof that Supabase migration history has been reconciled. Do not replay legacy SQL migrations. Before event schema DDL, establish a safe migration workflow for new isolated objects and record the live baseline without rewriting history.

### Stage 1 — event and organiser foundation: implementation contract

The first event-domain increment is deliberately limited to organiser identity and event lifecycle. It does not include ticket types, attendee registrations, orders, payments, QR tickets, check-in, referrals, or redesign of existing template experiences.

**Organiser model**
- Create a distinct organiser record linked to an authenticated Dummmy account; do not overload profiles or templates.
- MVP ownership is one organiser workspace per account. A later membership model can add staff/team access without changing event ownership semantics.
- Organiser display name and public slug are distinct from the account email. Contact email is private and must not be exposed through public event reads.
- Organiser data is readable and editable only by its owner and authorised platform administrators, except a deliberately limited public organiser projection when public event pages are implemented.

**Event model**
- Each event belongs to exactly one organiser.
- Event identity includes a stable UUID and unique public slug; title, summary, description, category, timezone, start/end timestamps, location mode and safe public location details, optional cover image, pricing mode, currency, registration window, visibility, lifecycle status, and audit timestamps.
- Lifecycle values: draft, published, paused, cancelled, archived. Publishing requires the minimum event information to be valid; editing a published event must not silently reset its status.
- Visibility values: public, unlisted, invite-only. Public discovery later lists only published public events. Unlisted events are reachable by a known URL but omitted from discovery. Invite-only access requires a separate invitation/authorisation mechanism before registration is built.
- Pricing mode is free or paid, but Stage 1 stores only the event policy. It must not accept payments or create ticket/order records.
- Store timestamps as timestamptz and retain an IANA timezone identifier for display and date-boundary calculations. Currency is an ISO 4217 code; monetary ticket prices will be stored in integer minor units in the ticketing stage.
- Event cancellation and archive are lifecycle states, not hard deletion. Draft deletion, if supported, must be owner-scoped and auditable.

**Access control**
- Organiser owners can create, read, update and manage only their own organiser/events.
- Platform administrators retain authorised operational access.
- Anonymous/public reads must return only published, non-invite-only event information. Public event access must not expose organiser contact email, private online access details, attendee data, or unpublished content.
- RLS is mandatory for every exposed table. New public-schema tables require deliberate Data API exposure and explicit grants; do not rely on automatic exposure/grants.
- Enforce ownership and state transitions in database policies/constraints or trusted server-side operations, not only in the UI.
- Avoid broad SECURITY DEFINER RPCs. Use ordinary RLS-backed operations wherever possible.

**Integration boundaries**
- Keep templates and events separate. A template may optionally be linked to an event as a design asset, but template event_name and registration_link are not the event record.
- Existing design editor, DP generator, published designs, template Explore, template detail, and current user dashboard remain intact. Event routes and organiser dashboard are additive.
- The existing DP generator remains a promotional graphic capability; it is not proof of event registration, payment, ticket validity, or admission.

**Stage 1 completion criteria**
- An authenticated user can create and manage their organiser workspace and draft events.
- Organiser ownership is enforced by RLS and tested against another authenticated user and the existing admin.
- Event publish/pause/cancel/archive transitions are explicit and validated.
- Public/anonymous reads cannot access drafts, invite-only event data, organiser contact details, or private operational fields.
- Event creation/editing works without changing existing template workflows.
- Database types are regenerated from the verified live schema after the approved schema change.
- No ticketing/payment/registration/check-in behavior is implied by the Stage 1 UI.


### Stage 1 — proposed initial database contract (design only; not yet applied)

The first additive schema increment is proposed as two tables only:

**public.organizers**
- id uuid primary key, also the owning auth.users.id (one organiser workspace per account in the MVP).
- display_name text not null.
- slug text not null unique, lowercase URL-safe format.
- created_at and updated_at timestamptz.
- No email, phone, bank details, payout details, or other private contact fields in this public-facing row.

**public.events**
- id uuid primary key.
- organizer_id uuid not null references public.organizers(id) with deletion restricted.
- slug text not null unique, lowercase URL-safe format.
- title text not null; optional summary, description and category.
- status constrained to draft, published, paused, cancelled, archived.
- visibility constrained to public, unlisted, invite_only.
- starts_at and ends_at timestamptz (nullable while drafting), with end-after-start validation when both exist.
- timezone text not null, default Africa/Lagos; application validates it as an IANA timezone.
- location_type constrained to in_person, online, hybrid; optional venue_name, venue_address, city, country_code.
- optional cover_image_url; event media gallery/storage policies are a later increment.
- created_at, updated_at and published_at timestamps.

RLS contract:
- Organiser rows: owner and platform admin can read/update; a limited public read is allowed only for organisers attached to published public events. No private contact details are stored in this table.
- Event rows: owner and platform admin can manage all lifecycle states. Anonymous and ordinary public reads are limited to published events with visibility=public. Unlisted and invite_only rows remain private until a dedicated controlled-access mechanism is implemented.
- Insert requires organizer_id = auth.uid(). Updates cannot transfer ownership or bypass allowed lifecycle values.
- Explicit SELECT/INSERT/UPDATE grants for the intended API roles are applied only alongside RLS. No broad DELETE grant or policy is added in this first increment.

Deliberately deferred from this first schema increment:
- Ticket types, inventory, registration windows, capacity, attendee forms, orders, payment attempts, provider webhooks, fees, refunds, withdrawals, QR credentials, check-in, invitations, referrals, team memberships and event media galleries.
- These belong to later stages and must not be represented by placeholder columns or counters in Stage 1.

**Migration gate:** the live project has no migration history and no Supabase development branch. The existing historical migration files do not match the complete live schema, and the five security SQL files in the repository were applied directly rather than registered as migration history. Do not run a normal CLI migration push or replay old migrations. The proposed two-table schema has not been applied. Before DDL, choose and document a safe forward-migration workflow that cannot accidentally replay historical files. No schema mutation is authorised by this design note alone.


### Stage 1 — organiser and event schema applied (2026-12-13)

The approved two-table foundation has been applied directly to the live Supabase project `ugwrndjpzzfgmklijdjy`.

Created:
- `public.organizers`: one workspace per auth user, with a private owner identity, public display name and unique slug.
- `public.events`: organiser-owned event records with lifecycle, visibility, schedule/timezone, location metadata and optional cover image URL.

Security and API access:
- RLS is enabled on both tables.
- Owners and the existing platform administrator can manage their records.
- Anonymous and signed-in public reads are limited to published events with public visibility and the corresponding organiser's non-sensitive public profile.
- Draft, unlisted and invite-only event records are not exposed to other users.
- No delete policies or delete grants were added.
- The broad default table grants inherited at creation were explicitly revoked from PUBLIC, anon and authenticated, then replaced with SELECT for public reads and column-scoped INSERT/UPDATE grants for authenticated users. Authenticated users cannot update event IDs or organiser ownership.
- service_role retains its existing privileged access.
- updated_at triggers reuse the previously hardened invoker trigger function.

Validation:
- Owner transaction test saw all three own probe event states (public, unlisted, draft).
- Anonymous transaction test saw only the published public event and its organiser.
- A different authenticated user saw only the published public event and its organiser.
- Existing administrator test confirmed access to another user's organiser and event.
- All test rows were inserted inside transactions and rolled back; no test records remain.
- Grants verified: anon can SELECT only; authenticated table-level INSERT/UPDATE/DELETE are absent; event owner/id columns are not updateable; service_role retains privileged access.
- TypeScript database types were regenerated from the live public schema and updated in `src/integrations/supabase/types.ts`. Types for client-revoked RPCs were deliberately omitted.

Migration record:
- Exact normalized SQL is recorded in `supabase/migrations/202612130006_create_organizer_event_foundation.sql`. It documents the directly applied schema and final grants; it is not a Supabase migration-history entry.
- Historical migrations were not replayed and migration history remains unreconciled.

Scope boundary:
- No event UI/routes, ticket types, attendee registrations, orders, payments, refunds, QR tickets, check-in, referrals, DP redesign, deployment or merge were included. Those remain subsequent increments.


### Stage 1 application increment — organiser workspace and draft event management

**Implementation boundary:** Add the first usable organiser workflow on top of the already-applied `public.organizers` and `public.events` schema. No database DDL or migration-history changes are part of this increment.

#### User journey
1. An authenticated user opens the organiser area.
2. If no organiser workspace exists for the signed-in user, show a focused onboarding form for organiser display name and public slug.
3. Create the organiser row using the authenticated user's own ID. Workspace creation must be idempotent and must not create duplicate workspaces on retries.
4. After onboarding, show the organiser dashboard and that organiser's events.
5. Allow the organiser to create a new event as a draft and edit existing drafts.
6. Save event details to the existing events table. Draft creation/editing must never set a published timestamp or transition an event to published.

#### Routes and navigation
- Add a lazy-loaded `/organizer` route for onboarding and organiser dashboard states.
- Add `/organizer/events/new` for draft creation.
- Add `/organizer/events/:eventId/edit` for editing an owned draft.
- Add an unobtrusive `Manage events` entry for signed-in users in the existing account navigation. Do not replace or repurpose the current template dashboard or editor routes.
- Preserve existing sign-in/sign-up destinations and all template/DP routes.

#### Dashboard scope
- Display organiser identity and a clear create-event action.
- Show accurate event counts derived from the organiser's events: total, drafts and published. Do not invent attendance, ticket-sales, revenue, withdrawal or registration metrics before those domains exist.
- List events with title, date, status and last-updated information; include useful loading, empty and error states.
- Keep the dashboard responsive and consistent with existing light/dark theme and component patterns.

#### Event editor scope
- Support title, slug, short summary, description, category, start/end date-time, timezone, location type, venue name/address, city, country code and optional cover image URL.
- Validate required title, URL-safe slug, date ordering and basic field lengths before saving.
- Default timezone to Africa/Lagos and status to draft.
- Save only to the signed-in organiser's event records. On edit, verify ownership and draft status before allowing changes.
- Do not expose publish, pause, cancel, archive, ticket, payment, attendee, QR, referral or DP controls in this increment.
- No image upload/storage implementation; cover image remains an optional URL field until a separately scoped storage workflow is approved.

#### Security and data behaviour
- Use the existing Supabase RLS as the authority; never rely on client filtering alone.
- Fetch organiser and event data with TanStack Query using the existing QueryClient defaults. Invalidate only affected organiser/event queries after mutations.
- Handle slug uniqueness conflicts with a clear user-facing error; never silently overwrite another record.
- Do not add broad RPCs, service-role usage, schema changes, new dependencies or unrelated refactors.
- Preserve the existing design editor, generator, DP creation/sharing/download, template dashboard and authentication flows.

#### Definition of done
- [ ] Authenticated user without an organiser sees onboarding, not an empty/broken dashboard.
- [ ] Workspace creation is safe on retry and cannot create a second workspace for the same user.
- [ ] Existing organiser returns directly to the dashboard.
- [ ] Owner sees only their own private events and public events permitted by existing RLS.
- [ ] Create and edit draft flows persist and reload correctly.
- [ ] A different user cannot edit another organiser's event.
- [ ] No path in this increment publishes an event.
- [ ] Loading, empty, validation, conflict and network-error states are present.
- [ ] Light/dark and mobile/desktop layouts are checked.
- [ ] Existing routes and DP/editor behaviour remain untouched.
- [ ] Build and lint are run if the available execution environment permits; limitations are reported honestly.

**Explicit exclusions:** ticket types, inventory, attendee registration, orders, payment gateway, refunds, balances, withdrawals, QR ticket generation, scanning/check-in, referrals, team access, event discovery pages, DP integration changes, deployment, PR creation and merge.


### Preview build repair — sign-up string syntax (2026-12-13)

**Scope:** Correct the single JSX string-literal syntax error identified by the Vercel Preview build in `src/pages/SignUp.tsx`.

- Preserve the existing generic, non-enumerating sign-up confirmation message and all authentication behaviour.
- Change only the string quoting/escaping needed for the apostrophe in “you'll”.
- Do not modify auth logic, UI, dependencies, database schema, environment variables, Vercel project settings, or unrelated files.
- Verify the exact source diff and run a fresh Vercel Preview build for the corrected commit.
- Do not deploy to Production, promote a Preview, merge a PR, or alter deployment protection as part of this repair.

**Definition of done:** the source parses and the Vite production build completes successfully; the deployment is explicitly a Preview and the corrected commit is identifiable.


### Preview build repair — duplicate sign-up string syntax (2026-12-13)

**Scope:** Correct the second occurrence of the same JSX string-literal syntax error, identified by the next Vercel Preview build in `src/components/AuthModal.tsx` (line 64).

- Preserve the existing generic, non-enumerating sign-up confirmation message and authentication behaviour.
- Change only the string quoting/escaping needed for the apostrophe in “you'll”.
- Do not modify auth logic, UI, dependencies, database schema, environment variables, Vercel project settings, or unrelated files.
- Verify the exact source diff and run a fresh Vercel Preview build for the corrected commit.
- Do not deploy to Production, promote a Preview, merge a PR, or alter deployment protection as part of this repair.

**Definition of done:** both sign-up message occurrences parse correctly and the Vite production build completes successfully; the deployment is explicitly a Preview and the corrected commit is identifiable.


### Organiser UX and navigation refinement (2026-12-13)

**Goal:** Improve wayfinding and the usability of the existing organiser onboarding, dashboard and draft event form without expanding the underlying event capabilities.

#### Organiser navigation
- Provide consistent contextual navigation from organiser pages to the homepage, design dashboard, template Explore page and organiser workspace.
- Keep the existing account menu entry to Manage events; do not replace the existing design dashboard or editor navigation.
- Use real client-side routes for internal navigation. Do not introduce links to routes that do not exist.
- Show clear location/breadcrumb context on the organiser dashboard and event form.
- Draft event rows link to their existing edit route. Non-draft rows must not masquerade as links or send users back to the same dashboard; present them as non-editable in this stage with a clear status explanation.
- Provide responsive navigation that remains usable on small screens.

#### Event creation and editing
- Keep the existing single-page draft form and its current fields/data model.
- Add compact in-page section links for Basic information, Date and time, Location and Cover image, with matching section anchors and accessible labels.
- Make the form's save/cancel actions and return-to-organiser navigation consistently visible and understandable.
- Improve hierarchy and helper copy so required details, optional details, timezone and draft-only save behaviour are clear.
- Preserve existing validation, timezone conversion, owner checks, draft-only update condition, Supabase payload and query invalidation semantics.
- Do not add publish controls, ticketing, registration, payments, QR/check-in, image upload, new routes, schema changes, dependencies or migrations.

#### Dashboard refinement
- Retain accurate event totals/draft/published counts and current loading/error/empty states.
- Improve event list affordance and clarify which actions are available in this stage.
- Keep the organiser identity and create-event action prominent without adding fabricated analytics.

#### Website wayfinding
- Add/strengthen contextual links only to existing routes: `/`, `/create`, `/explore`, `/dashboard`, and `/organizer`.
- Preserve existing homepage navigation and account menu behaviour.
- Do not create placeholder destinations or change unrelated footer/company links in this increment.

#### Definition of done
- [ ] An organiser can move between the organiser workspace and existing design/template areas without relying on browser back.
- [ ] The dashboard makes draft editability clear and has no dead-end event-row links.
- [ ] The event form provides working section-jump links on desktop and mobile.
- [ ] Home, design dashboard, Explore and organiser links resolve to existing routes.
- [ ] Existing event data, RLS assumptions, draft-only save behaviour and DP/editor routes remain unchanged.
- [ ] Light/dark and responsive layouts are preserved.
- [ ] No database, dependency, deployment, PR or merge changes are made as part of this increment.


**Implementation note (2026-12-13):** The organiser UX refinement is being implemented only in `src/pages/OrganizerDashboard.tsx` and `src/pages/OrganizerEventForm.tsx`. The existing route map, Supabase schema/RLS, event payload, ownership checks, draft-only save behaviour, validation and query invalidation remain the source of truth. This increment adds navigation to existing routes, dashboard wayfinding/status clarity, and event-form usability/accessibility improvements. No new routes, dependencies, schema changes, deployment, PR or merge are authorised.


### Organiser dashboard and event setup visual redesign (2026-12-13)

**Goal:** Replace the current loosely structured organiser screens with a coherent, premium event-management workspace. The redesign covers onboarding, dashboard layout, event list hierarchy, typography, alignment, spacing, colour application, responsive navigation, and event-form progress/navigation.

**Visual direction:** Use the established Inter typeface, semantic light/dark tokens, blue brand accent, lucide-react icons, shadcn/ui primitives, and existing Tailwind foundation. Prefer a calm neutral workspace, strong grid alignment, restrained blue emphasis, crisp typography, consistent card density, and clear primary actions. Avoid decorative gradients, arbitrary colour blocks, oversized headings, excessive rounding, and dense card grids.

**Dashboard:** Establish a consistent application shell and navigation hierarchy; create a clear organiser identity/header area; align overview metrics to a deliberate grid; improve event list/table hierarchy and status/date alignment; make draft edit actions obvious; retain existing loading, error, empty, sign-out, and navigation behaviour. Do not add fake analytics or unavailable event operations.

**Onboarding:** Present workspace setup as a focused, balanced first-run experience with clear value explanation, aligned fields, visible URL preview, validation/loading feedback, and a clear primary action. Preserve idempotent workspace creation and existing database payload.

**Event form:** Recompose the form into a structured setup experience with clear step/section navigation and a progress indicator derived only from actual form completeness. Progress must be descriptive rather than imply that an event is published or ready for sale. Preserve all fields, current validation, timezone conversion, owner checks, draft-only persistence, Supabase payload and query invalidation. Make primary save/cancel actions easy to reach on mobile and desktop.

**Responsive and accessibility:** Check small mobile, tablet, and desktop layouts; no horizontal overflow or overlapping sticky elements; use semantic headings, labels, keyboard focus, aria labels, readable contrast, and reduced reliance on tiny metadata.

**Hard boundaries:** No schema, migration, dependency, payment, ticket, attendee, QR, referral, DP, editor, generator, or global token changes. Do not add routes. Do not change existing business logic or deploy, open a PR, or merge without approval.

**Definition of done:** Dashboard and onboarding share one deliberate visual system; event form has accurate completion progress and clear section navigation; all existing states and route links remain functional; light/dark and responsive behaviour are reviewed; source diffs are scoped and build verification is reported honestly.


### Organiser experience — token-first component redesign reset (2026-12-13)

**Reason for reset:** The previous page-level visual pass did not establish a real token system or a reusable component language. Treat that visual pass as rejected. Do not preserve its styling merely because it is already committed; retain only working behaviour and data flow.

**Scope:** Rebuild the organiser onboarding, dashboard, and event create/edit experience as a coherent component system. This is a scoped feature redesign, not a product-wide redesign of the editor, generator, template discovery, DP, authentication, or admin areas.

#### 1. Token architecture — mandatory before component styling

Create an organiser-scoped token layer, namespaced under the organiser application root so it cannot accidentally restyle unrelated Dummmy routes. Tokens must be the only source for organiser UI styling values.

Token groups:
- Colour roles: page/canvas, primary/secondary surfaces, raised surface, primary/secondary text, quiet text, borders, subtle separators, brand action, brand hover/pressed, selected, focus, success, warning, danger, and informational states.
- Typography: interface family (existing Inter), page/section/component/body/label/helper/metadata sizes, weights, line heights, and letter spacing.
- Spacing: a 4px-based scale with named values for inline gaps, field gaps, component padding, section spacing, page gutters, and layout gaps.
- Geometry: control heights, icon sizes, content widths, breakpoints, border widths, radii, and touch-target minimums.
- Elevation: named surface, menu, sticky panel, and dialog shadows; avoid per-component shadow literals.
- Motion: shared short/standard/overlay durations and easing; respect reduced motion.
- Layout: organiser page max-width, form column widths, sidebar width, header height, and sticky offsets.

Tokens must support both light and dark themes and use semantic roles rather than literal colours in component styles. Do not introduce a second font or icon library. Avoid duplicating global token names; organiser-specific tokens must be namespaced and may reference the existing semantic theme variables where appropriate.

#### 2. Component inventory — each component designed and reviewed independently

Build/reuse small components rather than styling whole pages as one-off compositions:
- OrganizerAppShell: page canvas, shared top-level layout, responsive gutters, and theme scope.
- OrganizerTopBar: brand, contextual navigation, mobile navigation, account/sign-out action.
- OrganizerBreadcrumbs: route context and consistent separators.
- OrganizerPageHeader: eyebrow, title, supporting text, and primary action.
- OrganizerSectionHeader: section title, description, and trailing action.
- OrganizerSurface: consistent surface/border/radius/padding variants.
- OrganizerMetric: label, value, optional icon/context; no invented metrics.
- OrganizerStatus: semantic event status treatment with accessible text.
- OrganizerEventList and OrganizerEventRow: aligned desktop information and intentional compact mobile layout.
- OrganizerEmptyState, OrganizerLoadingState, and OrganizerErrorState: distinct, consistent feedback patterns.
- OrganizerWorkspaceSetup: focused onboarding composition with name, slug, validation, and submit states.
- OrganizerFormProgress: truthful completeness count and accessible progress indicator.
- OrganizerFormNavigation: section jump links with active/focus states.
- OrganizerFormSection: consistent section heading, description, surface, and field layout.
- OrganizerField: shared label, required/optional indicator, control, hint, and error spacing.
- OrganizerCoverPreview: predictable 16:9 preview, empty/error state, and URL field.
- OrganizerSavePanel: draft-only explanation, save/loading state, and cancel action.

Each component must have a clear responsibility, consistent dimensions, semantic markup, keyboard/focus behaviour, and no hidden business logic. Reuse existing shadcn/Radix controls where they are already appropriate; do not create duplicate primitive controls.

#### 3. Page composition and visual direction

- Onboarding: a balanced, calm setup screen; no oversized marketing hero or decorative badge. The form is the primary task and the URL preview is clear.
- Dashboard: an efficient organiser workspace with a compact header, three accurate event-count metrics, a well-aligned event list, and a useful empty state. No decorative analytics, fake trends, or excess cards.
- Event setup: a focused form workspace with clear section hierarchy, compact section navigation, a stable preview/save rail on wide screens, and a deliberate stacked layout on mobile. Progress reflects only actual completion and never implies publishing or ticket readiness.
- Navigation: clear links to existing Home, design dashboard, Explore, and organiser routes. Do not invent destinations.
- Visual language: precise alignment, controlled type scale, restrained blue, calm neutral surfaces, crisp separators, consistent control heights, and restrained elevation. Avoid gradients, arbitrary coloured panels, decorative pills, oversized type, and excessive rounding.

#### 4. Implementation order

1. Inspect the current organiser pages, shared UI primitives, CSS variables, Tailwind mappings, and actual route behaviour. Identify token conflicts and avoid changing unrelated global styles.
2. Add this scope before implementation (this section is the authorisation record).
3. Implement the organiser-scoped token stylesheet and document the token contract.
4. Implement shared organiser components individually, using only tokens for styling.
5. Recompose onboarding, dashboard, and event form from those components.
6. Review each component and each route at mobile, tablet, and desktop widths in light and dark themes.
7. Verify all existing navigation, workspace creation, event queries, draft save/edit, validation, ownership checks, and query invalidation remain unchanged.

#### 5. Hard boundaries

- Preserve all current Supabase schema, RLS, query keys, mutations, payloads, validation, timezone conversion, ownership checks, draft-only restrictions, and route definitions.
- No ticketing, registration, payment, attendee, QR/check-in, referral, or publication functionality.
- Preserve the existing DP creation, graphic/dialog, download, and social-sharing experience without modification.
- Do not change global typography, colour palette, Tailwind palette, shared UI primitives, editor, generator, template dashboard, authentication, footer, or unrelated routes as part of this scoped redesign.
- No new dependency, database change, migration, production deployment, PR creation, merge, or production promotion without separate approval.
- Keep changes on scope/event-platform-foundation; use a single implementation commit where practical to limit deployment churn.

#### 6. Definition of done

- [ ] Every organiser visual value is sourced from a named organiser token; no ad-hoc colour, spacing, type, radius, shadow, or dimension values remain in organiser component styles.
- [ ] Components in the inventory are independently reusable and have consistent states.
- [ ] Onboarding, dashboard, and event form are composed from the shared components rather than bespoke page-level styling.
- [ ] Light and dark themes have deliberate contrast and complete interaction states.
- [ ] Mobile, tablet, and desktop layouts are intentionally designed with no overflow or sticky collisions.
- [ ] All existing routes, navigation, data behaviour, validation, and draft-only rules are preserved.
- [ ] Build/lint and available Preview checks are reported accurately; no claim of visual verification without actually inspecting the rendered routes.

## Event creation wizard, generated URLs, and cover upload (2026-12-15)

### Product behaviour

- Remove the manually editable primary event URL/slug field from event creation.
- Generate each event's primary slug with the same algorithm used by the existing DP publisher: eight random characters from `abcdefghijklmnopqrstuvwxyz0123456789`. Do not derive the primary slug from the event title.
- Keep an optional custom URL as a separate action, mirroring the existing DP custom URL editor:
  - lowercase and strip characters outside `a-z0-9-`;
  - maximum 30 characters and minimum 3;
  - show availability/validation feedback;
  - save it separately from the generated slug;
  - keep both the generated and custom URLs active.
- Event URLs use the `/event/:slug` convention; DP routes remain `/dp/:slug`. The public event-page resolver belongs to the public event pages stage and is not part of this organiser-flow increment. Do not change or refactor DP generation, slug logic, or UI.
- Check event slug/custom-slug collisions against both event slug columns before saving. Database enforcement must prevent route collisions, not rely only on client checks.

### Guided event creation

- Replace the long multi-section event form with four single-step screens: **Basics**, **Date & time**, **Location**, and **Cover image**.
- Retain one **Event details** progress/navigation component. It must contain the four step links exactly once, be keyboard accessible, show the active/completed state, and allow navigation between steps without a second duplicate navigation list.
- Render only the active step's fields. Every step has a working **Back** action and **Save & Continue** action; the first step's Back action returns to the organiser dashboard. The final step uses a clear save-draft completion action.
- Persist each step as a draft before advancing. A newly created draft receives its generated slug when the Basics step is first saved; later steps update the same owned draft. Returning to an earlier step must reload/preserve saved values.
- Step navigation, breadcrumbs, top-bar back, dashboard return, and edit-draft links must all resolve to valid destinations. Do not publish an event or imply it is live during draft creation.
- Remove duplicated section navigation and progress summaries. The single Event details component owns step navigation and progress.

### Cover image upload

- Replace the non-functional URL-only cover field with a real, keyboard-accessible file picker/dropzone and image preview.
- Store event cover images in a dedicated Supabase Storage bucket with a 5 MB limit and allowlisted image MIME types.
- Publicly serve the image only as an event-cover asset; restrict upload, replacement, and deletion to the authenticated owner of the matching event. Storage paths must be namespaced by user and event ID.
- Upload and save errors must be visible; show upload progress and do not save a broken cover URL. Retain the ability to remove/replace a selected cover.
- Do not add gallery or additional image upload in this increment.

### Boundaries and definition of done

- Keep the organiser display-name onboarding, but remove the manual public workspace URL input. Generate the internal organiser slug automatically from the display name with a collision-safe suffix; do not add or imply a public organiser page in this increment.
- No changes to DP generation, template editor, generator, auth, global tokens, payment, tickets, attendee registration, QR, or event publishing.
- No unrelated refactors, new dependencies, PR, merge, or Production deployment.
- Verify each step's save/reload/back/jump behaviour, generated and custom URL collision handling, upload ownership, MIME/size rejection, replacement, and light/dark responsive states before calling the work complete.

## 18. Premium product experience and cross-page composition

This section is a standing product-wide requirement. It applies to every future Dummmy change, including pages that are not part of the event platform.

### Experience benchmark principles

Use competitor research as a source of interaction patterns, not as a visual template to copy.

- **Trankets:** make the organiser's next task obvious; keep event setup focused; separate event basics, location, descriptive details, ticket configuration, and operational settings into understandable stages; show useful event state and next actions together; keep the attendee, ticket, and event records connected.
- **TixTango:** reduce the path from discovery to ticket purchase; prioritise mobile-first event discovery; make ticket purchase feel direct; support guest checkout; communicate private/invite-only access and QR entry clearly.
- **Dummmy's product distinction:** preserve the existing design/template/DP workflows as first-class experiences. Event ticketing must feel like a natural extension of Dummmy, not a disconnected microsite or a second product with unrelated navigation and styling.

Never copy competitor branding, layouts, text, or proprietary visual assets.

### One authoritative content grid

- Use one shared page container system across the product. Default wide content width is 1200px; standard application content is 1120px; focused forms and reading columns are 760px; narrow authentication content is 440px.
- Every section within the same page must align to the same container edges unless a deliberate full-bleed media or background treatment is documented.
- Nested cards, forms, section headers, tables, and action rows must not silently introduce a wider or narrower alignment plane.
- Use a single responsive page gutter: 32px on wide desktop, 24px on tablet, and 16px on mobile. Safe-area insets must be respected.
- A two-column layout must use an explicit content/aside grid and a consistent gap. The main column, aside, and page header must share the same parent grid.
- Do not mix arbitrary max-width classes or hard-coded widths within one page. Add a named container variant only when the content genuinely requires it.

### Composition and rhythm

- Define page structure before styling individual cards. A page must have a clear header, primary task or content region, supporting context, and next action.
- Keep section order aligned with the user's real workflow. A section must explain why it exists and how it relates to the previous and next section.
- Use the spacing scale consistently: 4, 8, 12, 16, 24, 32, 40, 48, 64, 80px. Use 24–32px between major sections, 16–24px inside cards, and 8–12px between related controls.
- Align titles, descriptions, controls, card edges, and action groups to a common grid. Avoid visually drifting columns, uneven card widths, inconsistent gutters, and isolated controls.
- Use whitespace to establish hierarchy; do not fill every gap with a card, divider, badge, or decorative element.
- Repeated cards in a row share a consistent grid, padding, radius, and internal alignment. Variable content may grow vertically but must not distort the grid.
- Use full-bleed or asymmetric composition only when it serves a clear editorial or media purpose, never accidentally.

### Typography and hierarchy

- Keep Inter as the interface font and use a deliberate type scale with restrained weight contrast.
- Page title: 28–32px desktop, 24–28px mobile. Section title: 18–22px. Card title: 15–17px. Body: 14–16px. Supporting text: 13–14px. Metadata: 12px minimum where practical.
- Establish hierarchy through size, weight, line-height, and spacing—not by making every heading oversized or bold.
- Use consistent line heights: display 1.1–1.2, headings 1.25–1.35, body 1.45–1.6.
- Avoid arbitrary letter spacing, all-caps labels as a default, text that is too small to scan, and mixed font families.
- Use tabular numerals for prices, metrics, dates, counts, and table values.

### Shape, surfaces, and visual restraint

- Use a coherent radius family: 8px controls, 10px compact surfaces, 12px standard cards, 16px large panels/dialogs. Pills are reserved for tags, status indicators, and genuinely pill-shaped controls.
- Use one border treatment and a restrained elevation scale. Do not layer border + shadow + tinted background on every nested card.
- Establish surface hierarchy with background and spacing first; use borders only to clarify boundaries.
- Buttons in the same action group must have the same height, radius, typography, and icon alignment.
- Inputs, selects, textareas, uploaders, and date/time controls must share heights, border, focus, helper text, and error treatment.
- Avoid gratuitous gradients, oversized rounded cards, floating controls without purpose, and inconsistent corner shapes.

### Task flow and information architecture

- Prefer progressive disclosure: show only the decisions needed for the current task, while keeping progress and next steps understandable.
- A multi-step workflow must have one coherent step navigation/progress system, clear completed/current/available states, and predictable Back/Continue behaviour.
- Save behaviour must be explicit: users should know whether changes are saved automatically, saved as draft, or published.
- Keep related tasks together. For event management, event overview, details, tickets, attendees, check-in, promotion, and settings must be connected through a consistent event workspace. Do not create isolated pages with no wayfinding.
- Distinguish setup tasks from ongoing management tasks. Do not mix event creation fields with attendee operations or finance metrics prematurely.
- Show context at the point of decision: event name, draft/published state, date, location, ticket availability, and relevant next action.
- Avoid duplicate fields, duplicate navigation, duplicate progress indicators, and repeated calls to action.
- All links and buttons must have clear labels and meaningful destinations. Do not present an element as interactive if it is not.

### Responsive and accessibility quality

- Design mobile layouts intentionally; do not simply stack desktop cards and preserve desktop spacing.
- Use consistent breakpoints and ensure page gutters and content widths remain aligned at every viewport.
- Use minimum 44px touch targets for primary mobile controls where possible.
- Preserve visible keyboard focus, semantic heading order, accessible labels, reduced-motion preferences, and readable contrast.
- Avoid horizontal scrolling for primary workflows. If a data table requires horizontal scrolling, provide a deliberate mobile alternative.

### Review gate for every implementation

Before coding:
1. Map the user's task and the relationships between all sections involved.
2. Inspect existing components, tokens, route structure, and relevant adjacent pages.
3. Identify the page container and alignment grid before choosing component widths.
4. Reuse existing primitives and remove inconsistency at the shared source rather than patching individual instances.
5. Update this document before changing implementation.

Before considering work complete:
1. Review the entire page from top to bottom, not isolated components.
2. Compare the left and right edges of all section headers, cards, forms, tables, and action areas.
3. Check typography hierarchy, spacing rhythm, component shape, and alignment as one composition.
4. Test mobile, tablet, desktop, light mode, and dark mode.
5. Walk through the real user task from entry to completion and check every link, button, validation, save, and back action.
6. Confirm no unrelated workflow or existing Dummmy capability was changed.

**Standing acceptance standard:** Every Dummmy screen must feel like part of one carefully art-directed product. No section may look wider, narrower, heavier, denser, or more decorative than its neighbours without a clear product reason.

## 19. Organiser wizard visual redesign — corrective scope (2026-12-15)

The previous shared-token pass is not accepted as the finished visual redesign. It improved alignment primitives but did not materially elevate the organiser UI. This corrective scope authorises a focused visual redesign of the organiser dashboard and event creation wizard, retaining all existing behaviour and data contracts.

### Event creation page composition
- The page header, progress navigator, active step content, and footer actions must share one consistent content grid and width.
- The Event details progress surface must have explicit bottom separation from the active step surface: at least 32px desktop and 24px mobile. No adjacent section may visually collide or appear merged.
- Give the progress navigator a deliberate visual hierarchy: compact eyebrow/context, readable heading and completion state, a thin progress indicator, and clearly differentiated step controls. Active, completed, upcoming, hover, focus, and disabled states must be visually distinct without relying on colour alone.
- On wide screens, compose the wizard as a balanced workspace: main form column plus a restrained contextual side panel only where it provides useful event-specific guidance or preview. Both columns must share a parent grid and align to the same top and bottom rhythm. On smaller screens, collapse the side panel cleanly without losing essential information.
- The active step must read as the primary task. Use a strong section title, concise explanation, grouped fields, consistent field labels/help/errors, and a clear action footer. Avoid stacking several visually identical bordered cards.
- Keep the four-step flow and all current persistence, validation, generated URL, custom URL, cover upload and draft-only semantics unchanged.

### Premium art direction
- Create depth through canvas/surface contrast, deliberate whitespace, typographic scale, and restrained elevation—not decorative gradients or piles of cards.
- Introduce a refined, restrained brand accent treatment for active navigation and primary actions; maintain semantic theme compatibility in light and dark modes.
- Improve typography hierarchy materially: page title, step title, field label, supporting copy, and metadata must be distinguishable at a glance.
- Standardise the shape system across the entire organiser experience; controls, progress navigation, panels, upload surfaces and buttons must feel like one family.
- Avoid small low-contrast metadata, cramped navigation, huge empty panels, arbitrary width differences, and redundant helper copy.
- Dashboard composition must receive the same attention: page intro and primary action, metric row, event list and empty state must form one aligned and balanced composition.

### Required acceptance checks
- The progress panel and next section have a visibly intentional gap at desktop, tablet and mobile sizes.
- Header, progress panel, active form, and action footer share the same content edges.
- The organiser experience has a noticeable and coherent visual improvement beyond width/token changes.
- All four wizard steps, jump navigation, back/continue, save/reload, upload selection, remove/replace and route links retain their existing behaviour.
- No unrelated Dummmy pages or the existing DP workflow are changed in this corrective pass.
- Do not claim final visual QA unless rendered screens are actually inspected at multiple viewport sizes and themes.
