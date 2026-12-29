# DP Creation Workspace Unification — Scope

## Objective
Unify the Dummmy DP creation experience into one coherent, consistently structured workspace. The page should feel like a single product surface rather than separate controls and panels assembled around the canvas.

## Target
- Creation route: `/create`
- Existing-design editing route: `/edit/:slug`
- Primary implementation: `src/components/editor/Editor.tsx`
- Supporting editor components: `CanvasStage.tsx`, `FloatingToolbar.tsx`, `PropertiesPanel.tsx`, `ColorPicker.tsx`, `ShapeRenderer.tsx`
- State and persistence: `src/hooks/useCanvas.ts`, `src/types/editor.ts`, and existing template services in `src/lib/templates.ts`
- Authentication surfaces: `src/components/AuthModal.tsx`, `src/pages/SignIn.tsx`, `src/pages/SignUp.tsx`, and `src/pages/ForgotPassword.tsx`

The `/dp/:slug` published-design generator is a separate experience. It is not being merged into the editor or redesigned as part of this scope.

## Product and design direction
- Establish one clear workspace hierarchy: compact global header, focused editing toolbar, central canvas/artboard, and a contextual inspector.
- Align section widths, spacing, borders, radii, typography, controls, and surface treatments to the existing Dummmy design system.
- Reduce visual fragmentation: avoid unrelated card treatments, duplicated headers, inconsistent control styles, and arbitrary spacing.
- Preserve deliberate whitespace and a restrained scale; do not enlarge the interface to fill space.
- Keep the canvas visually dominant while making its tools easy to locate.
- Recreate the fixed, centered artboard presentation from `Horlixs/FigmaDummmy` `/#editor`: preserve the design's aspect ratio and scale it to fit the available workspace.
- The artboard must remain fixed in the workspace. Remove canvas panning, pinch/scroll zoom, wheel zoom, and canvas scrolling; do not add scrollbars to the canvas area.
- Ensure the layout works as a unified experience on desktop and mobile, with intentional mobile inspector behaviour.
- Respect the existing light/dark theme system.

## Behaviour that must remain intact
- Canvas dimensions and uploaded background/frame image behaviour.
- Adding, selecting, editing, resizing, moving, duplicating, reordering, and deleting canvas elements.
- Text formatting, image handling, placeholders, layers, and properties controls.
- Selection transformer, fixed responsive canvas fit, preview, and keyboard shortcuts. No grid, canvas pan, zoom, or scroll interactions.
- Autosaved/local editor state, undo/redo, and loading an existing design by slug.
- Authentication gating, publish/update/publish-as-new flows, visibility settings, optional event name and registration link.
- Original and custom DP URLs, URL editing, publish success, and existing Supabase/template persistence.
- Existing route contracts and published-design rendering.

## Current canvas and frame-upload refinements
- Move the entire WorkspaceDesign canvas section downward as a single unit, preserving its internal layout and editor interactions.
- When the canvas has no uploaded frame and no elements, do not render the empty artboard surface at all. The “Upload your frame…” prompt must sit directly on one continuous workspace background, with no separate rectangle, shadow, panel, or split surface behind it.
- Use the same theme surface tokens for the canvas workspace and upload empty state so light and dark themes each read as one seamless area. Do not render a grid.
- Retain the existing frame-upload dialog and its upload workflow. Restyle the dialog controls, surfaces, borders, and text using shared theme tokens so it is coherent in both light and dark themes.

## Authentication visual refinement
- Restyle the authentication modal and standalone sign-in, sign-up, and forgot-password pages so they visibly belong to the same Dummmy design system.
- Use the existing warm neutral surfaces, ink/muted text, rust brand accent, Manrope typography, shared border/radius treatments, and theme variables. Support both light and dark themes.
- Style every authentication element consistently: heading and supporting message, sign-in/sign-up tab switcher, labels and input fields, leading/trailing icons, password visibility control, primary action, divider, Google action and mark, forgot-password link, feedback messages, and modal close control.
- Keep the modal compact and balanced, with a clear hierarchy, deliberate whitespace, aligned control widths, and responsive sizing. Avoid default-looking SVG/icon presentation or mismatched blue accent colors.
- Preserve all authentication behaviour, validation, loading/error/success states, redirect/callback behaviour, Google OAuth flow, route links, and form semantics. This is a visual-only refinement; do not alter auth logic or Supabase contracts.

## Implementation approach
1. Map the current editor component tree, route dependencies, state ownership, and data contracts before changing code.
2. Make the smallest safe structural refactor: extract presentational workspace regions into focused components while keeping editor state and business logic in the existing owner unless a clear boundary requires otherwise.
3. Apply a single visual system across the header, toolbar, canvas shell, inspector, dialogs, and responsive states.
4. Check TypeScript/build and review the diff for accidental changes to persistence, publishing, route behaviour, and canvas interactions.

## Explicit exclusions
- Do not rebuild the Konva editor or replace the existing editing engine.
- Do not change DP generation, published-DP customisation, or `/dp/:slug`.
- Do not introduce event-management dependencies into DP creation. Events and DP creation remain independently usable; any connection remains optional.
- Do not add new product features, alter database schemas, or change payment/registration flows.
- Do not merge this branch into `main` or production as part of this work.

## Completion criteria
- The editor reads and behaves as one coherent workspace across desktop and mobile.
- Existing editing, save/restore, publish, update, and URL flows remain functional.
- No duplicate or competing controls are introduced.
- TypeScript/build checks pass and the changed-file diff remains within this scope.

## Selection and alignment tools
- Remove the grid feature completely: no grid state, toolbar/status control, inspector checkbox, background pattern, or grid-related UI.
- Replace the generic guide-management controls with contextual, Figma-style alignment tools for selected design elements. Do not add ruler-style sticky guides or arbitrary horizontal/vertical guide lines.
- Support additive multi-selection through Shift-click on canvas elements and layer rows, with a clear visual indication of every selected element.
- Support Figma-style Shift-drag axis constraints: while Shift is held during a drag, lock movement to the dominant horizontal or vertical axis and keep the other coordinate fixed for the duration of that constrained movement. Preserve normal single selection when Shift is not held.
- When one or more elements are selected, expose functional alignment actions in the Properties inspector: align left, horizontal centre, right, top, vertical centre, and bottom.
- With exactly one element selected, align its visual bounds against the full artboard/background-image bounds (the canvas dimensions): left/top at the artboard origin, centre on the corresponding artboard axis, and right/bottom against the artboard's far edge. Do not align against the editor viewport or surrounding workspace.
- With two or more elements selected, align their visual bounds relative to the combined bounds of the selection. Also provide horizontal and vertical distribution when at least three elements are selected; distribution preserves the outermost selected elements and evenly spaces the elements between them.
- All alignment and distribution actions must update actual canvas element positions and participate in existing undo/redo and autosave.
- Keep the existing canvas selection and transform behaviour intact for single selection. Multi-selection must support selecting/deselecting individual elements and must not accidentally clear the selection when using the alignment controls.
- Do not alter the design data schema, export format, publish flow, or introduce persistent guide/grid state.
