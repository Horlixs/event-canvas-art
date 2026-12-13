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
