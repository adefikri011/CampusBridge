# CampusBridge Design System

**Status:** MVP baseline
**Direction:** Calm, clear, international, and student-centered. Follow the PRD; avoid generic dashboard patterns.

## 1. Visual foundations

### Semantic color tokens

| Token | Light value | Use |
|---|---|---|
| `background` | `#F8FAFC` | Application canvas |
| `surface` | `#FFFFFF` | Cards, dialogs, navigation |
| `foreground` | `#0F172A` | Primary text |
| `muted-foreground` | `#475569` | Secondary text |
| `primary` | `#1D4ED8` | Primary action, links, focus accents |
| `primary-foreground` | `#FFFFFF` | Text/icons on primary |
| `accent` | `#0F766E` | Limited secondary accent |
| `border` | `#E2E8F0` | Dividers and control boundaries |
| `success` | `#15803D` | Success |
| `warning` | `#A16207` | Warning |
| `destructive` | `#B91C1C` | Error/destructive action |

Use semantic tokens to keep components themeable. Verify text contrast; never rely on color alone for meaning. Dark theme is not required for MVP unless already configured.

### Typography, spacing, shape

- Reuse the configured project font; otherwise use a legible sans-serif/system fallback without adding a dependency.
- Body text 16px; supporting text no smaller than 14px; provide clear heading hierarchy and comfortable line-height for translated copy.
- Use a 4px spacing scale, primarily 8px increments. Keep content widths readable and cards consistent.
- Prefer subtle 1px borders and restrained elevation; avoid excessive gradients, shadows, and motion.
- Use consistent 8–12px control/card radii, visible focus rings, and approved Lucide icons. Label unfamiliar or icon-only actions accessibly.

## 2. Layout and responsiveness

- Mobile-first; test from 320px width upward.
- Use compact, labeled mobile navigation with safe-area padding; do not force a desktop sidebar on narrow screens.
- Desktop may use a sidebar and centered feed column; no secondary rail unless it adds real MVP value.
- Goal Card content wraps without horizontal scrolling. Long names, languages, and translated text must not overflow.
- Forms use full-width controls on small screens with clear labels and validation.
- Respect safe areas for installed PWA layouts; do not obscure browser/system install controls.

## 3. Components and interaction patterns

- **Buttons:** clear labels, one primary action per region, disabled/loading feedback, comfortable touch targets (44×44 CSS px where practical).
- **Forms:** persistent labels, explicit required fields, inline errors linked to controls, preserve entered values after recoverable errors.
- **Goal Card:** title, author/university context, visibility badge, tags, description, created time. Show original text by default; label translations clearly and never replace/hide the source.
- **Language controls:** distinguish interface language from communication/translation language in labels and settings.
- **Dialogs/sheets:** focused confirmations only; keyboard dismissal and sensible focus return.
- **Navigation:** accessible current destination; do not show deferred features as active.
- **Feedback:** short success toast for completed actions; persistent inline feedback for important failures.

## 4. Required UI states

Every data-driven screen defines loading/skeleton, empty with useful next action, error with safe retry, offline/network unavailable, success, and permission/not-found states. Offline must not appear as an empty feed. Translation failure must keep original content visible.

## 5. Accessibility and localization

- Target WCAG 2.2 AA contrast and keyboard operation for the primary journey.
- Use semantic headings/landmarks, labels, buttons/links, live regions for async feedback, visible focus, logical tab order, and screen-reader names for icon-only controls.
- Respect reduced-motion preference.
- Set document language from active `id`/`en` locale. Keep interface copy out of component literals.
- Allow translated text to expand and wrap; design future RTL support without claiming MVP RTL coverage.
- Render user content as escaped text, never trusted HTML.

## 6. PWA-specific UX

- Installed and browser experiences share the same responsive UI and routes.
- Include suitable app icons and a branded offline fallback.
- Distinguish unavailable network data from an empty feed.
- Never claim content or edits are saved offline. No background sync or push-permission prompt in MVP.
- Show an in-app install prompt only when the browser reports installability, and allow dismissal.