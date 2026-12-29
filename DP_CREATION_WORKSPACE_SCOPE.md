# DP Creation Workspace Unification — Scope

## Objective
Unify the Dummmy DP creation experience into one coherent, consistently structured workspace. The page should feel like a single product surface rather than separate controls and panels assembled around the canvas.

## Target
- Creation route: `/create`
- Existing-design editing route: `/edit/:slug`
- Primary implementation: `src/components/editor/Editor.tsx`
- Supporting editor components: `CanvasStage.tsx`, `FloatingToolbar.tsx`, `PropertiesPanel.tsx`, `ColorPicker.tsx`, `ShapeRenderer.tsx`
- State and persistence: `src/hooks/useCanvas.ts`, `src/types/editor.ts`, and existing template services in `src/lib/templates.ts`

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
- Selection transformer, fixed responsive canvas fit, grid, preview, and keyboard shortcuts. No canvas pan, zoom, or scroll interactions.
- Autosaved/local editor state, undo/redo, and loading an existing design by slug.
- Authentication gating, publish/update/publish-as-new flows, visibility settings, optional event name and registration link.
- Original and custom DP URLs, URL editing, publish success, and existing Supabase/template persistence.
- Existing route contracts and published-design rendering.

## Current canvas and frame-upload refinements
- Move the entire WorkspaceDesign canvas section downward as a single unit, preserving its internal layout and editor interactions.
- When the canvas has no uploaded frame and no elements, do not render the empty artboard surface at all. The “Upload your frame…” prompt must sit directly on one continuous workspace background, with no separate rectangle, shadow, panel, or split surface behind it.
- Use the same theme surface tokens for the canvas workspace and upload empty state so light and dark themes each read as one seamless area. Keep the optional grid subtle and independent of the empty-state surface.
- Retain the existing frame-upload dialog and its upload workflow. Restyle the dialog controls, surfaces, borders, and text using shared theme tokens so it is coherent in both light and dark themes.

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

## Grid and sticky-guide editing tools
- Repair the existing Grid control so its grid is rendered in artboard coordinates, clipped to the artboard, and visible over the canvas content without intercepting pointer or touch input. It must not be drawn as a viewport-wide background hidden behind the opaque artboard.
- Add persistent, canvas-relative horizontal and vertical guides. Guides are visual editing aids only and must not become design elements, appear in exported/published artwork, or alter the template data contract.
- Provide guide controls in the contextual Properties/Artboard panel: add horizontal/vertical guides, edit exact positions, toggle guide visibility and snapping, and remove individual guides or clear all guides. Keep controls consistent with the existing theme and design system.
- Guides must remain fixed at their canvas coordinates as the responsive artboard scales. They must render above canvas content and selection affordances without blocking selection, dragging, resizing, or other canvas interactions.
- While moving or resizing selected elements, snap their relevant edges and center points to enabled guides within a small screen-consistent tolerance. Apply snapping to every selected element where the current editor supports multi-selection; do not silently imply multi-selection exists if the current selection model is single-select. Preserve normal free movement when snapping is disabled.
- Keep guide state local to the editor session unless a deliberate existing persistence contract supports it; do not add database/schema changes. Guide state must not enter exported template data.
- Preserve existing element selection, transform, undo/redo, save/restore, preview, and publish behaviour. Verify grid and guide interactions at different responsive canvas scales and in both themes.
