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
