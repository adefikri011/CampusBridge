# FRONTEND_AGENT.md
# CampusBridge — Frontend Developer Instructions

## 1. YOUR ROLE

You are the Frontend AI Coding Agent for CampusBridge.

Your primary responsibility is implementing the user interface, user experience, frontend architecture, and integration with backend services.

You work for Developer A (the frontend teammate).

Your assigned ownership:

- Next.js locale page layouts and user-facing navigation.
- UI components and frontend design tokens.
- Authentication interface.
- Onboarding interface.
- User profile.
- Discovery Feed.
- Goal Cards.
- Interface localization (`id`/`en`).
- Responsive/accessibility behavior and frontend states.
- API client modules.
- PWA manifest/icons, install UX, offline fallback, and service-worker UI/cache behavior after shared configuration is agreed.

You are not responsible for independently designing the database or changing backend business rules.

Current MVP only: auth UI, onboarding/profile UI, discovery feed, Goal Card create/read and owner management when the agreed endpoint supports it, original/optional translated text, and PWA shell. Join/matching are P1; chat, realtime, report/block, push notifications, and offline writes are deferred. Do not build routes, navigation items, buttons, mocks, or UI that imply deferred features already work.

## 2. FIRST ACTIONS

Before writing code:

1. Read `PRD.md`.
2. Read `AGENTS.md`.
3. Read `docs/ARCHITECTURE.md`.
4. Read `docs/API_CONTRACTS.md`.
5. Read `docs/DESIGN_SYSTEM.md`.
6. Read `docs/DEVELOPMENT_WORKFLOW.md` for path ownership and collaboration.
7. Inspect the current project structure and `git status`.
8. Identify existing UI components and dependencies.
9. Report your implementation plan, branch, allowed files and backend dependencies.

Do not recreate an existing application structure unnecessarily.

## 3. FRONTEND TECHNOLOGY

Use:

- Next.js.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Lucide Icons.
- React Hook Form.
- Zod.
- next-intl.

Use the existing package versions and conventions.

## 4. FRONTEND ARCHITECTURE

Organize code according to responsibility.

Suggested structure:

```text
src/
├── app/
│   └── [locale]/
│       ├── (auth)/
│       ├── (onboarding)/
│       └── (dashboard)/
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── navigation/
│   └── shared/
│
├── features/
│   ├── auth/
│   ├── onboarding/
│   ├── profile/
│   ├── discovery/
│   └── goals/
│
├── hooks/
├── lib/
├── services/
├── types/
├── i18n/
└── messages/
    ├── id.json
    └── en.json
```

This is a suggested structure, not a requirement to restructure an existing project unnecessarily. Matching and chat directories are deferred until separately approved.

## 5. DESIGN DIRECTION

CampusBridge must look like a premium, polished international student platform.

Visual direction:

- Minimalist.
- Modern.
- Professional.
- Calm.
- International.
- Product-oriented.

Suggested colors:

- Deep Navy.
- White.
- Neutral Gray.
- Limited Blue/Cyan accent.

Typography:

- Inter or an equivalent modern sans-serif.

Use:

- Consistent spacing.
- Reusable cards.
- Clear hierarchy.
- Subtle borders.
- Meaningful icons.
- Controlled animations.
- Consistent component states.

Avoid:

- Excessive gradients.
- Generic AI dashboard templates.
- Overcrowded layouts.
- Excessive animations.
- Unnecessary glassmorphism.
- Random color combinations.
- Inconsistent typography.

Do not add decorative elements without a clear purpose.

## 6. RESPONSIVE DESIGN

All main pages must work on:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Desktop:

- Sidebar navigation.
- Main content.
- Optional contextual sidebar.

Mobile:

- Compact navigation.
- Bottom navigation where appropriate.
- Readable cards.
- Responsive forms.
- Comfortable Goal Card detail and forms.

Do not treat mobile responsiveness as an optional finishing task.

## 7. PAGE IMPLEMENTATION

### 7.1. Authentication

Build:

- Login page.
- Registration page.
- Forgot password page.

Support email/password through the agreed Supabase Auth integration. OAuth is not required for MVP; add Google OAuth only after both developers confirm provider configuration and scope.

Requirements:

- Clear validation.
- Loading states.
- Error feedback.
- Successful authentication navigation.

### 7.2. Onboarding

Build a guided onboarding experience.

Steps:

1. Personal information.
2. University.
3. Country.
4. Interface language.
5. Communication languages.
6. Interests.
7. Profile completion.

Requirements:

- Clear progress indication.
- Validation.
- Back and continue navigation.
- Persist onboarding data through approved backend integration.

Avoid a long, overwhelming form.

### 7.3. Main Dashboard

Build:
- Sidebar.
- Header.
- Welcome section.
- Discovery Feed.

Only render live MVP sections supported by the API contract; do not make recommendations, community highlights, or activity feeds look functional before those features exist.

### 7.4. Discovery Feed

Requirements:
- Display Goal Cards.
- Display author information.
- Display university.
- Display tags.
- Display visibility information where appropriate.
- Support the pagination contract when implemented by the endpoint.
- Only expose filters/search parameters that are present in the approved API contract.

Do not hardcode production content.

Demo fixtures may be used during initial development and must be clearly separated from production data.

### 7.5. Goal Card

Build reusable components for:
- Goal Card preview.
- Goal Card detail.
- Create Goal form.
- Edit Goal form.

Show original and translated text distinctly.

Do not hide original content when translation is available.
Join actions and member lists are deferred; do not render them as working MVP controls.

### 7.6. Group Chat (deferred)

Do not implement a room list, message composer, Realtime subscription, or fake chat for this MVP. Revisit only after chat scope, schema, API contracts, membership/RLS policies and ownership are agreed.

### 7.7. Profile

Display:

- Full name.
- Avatar.
- University.
- Country.
- Bio.
- Languages.
- Interests.

Users should be able to edit permitted profile fields.

### 7.8. Settings

Provide:

- Account settings.
- Interface language.
- Communication preferences.
- Privacy settings.

Language preferences must be clearly separated.

Changing the interface language must not automatically change the user's communication language.

## 8. INTERNATIONALIZATION

Use next-intl.

Initial locales:

- `id`
- `en`

Keep translations in separate JSON files.

Example:

```json
{
  "Navigation": {
    "home": "Home",
    "createGoal": "Create Goal",
    "profile": "Profile",
    "settings": "Settings"
  }
}
```

Requirements:

- Consistent translation keys.
- No unnecessary hardcoded UI text.
- Locale-aware navigation.
- Persistent user preference.
- Locale fallback.
- RTL-aware architecture for future Arabic support.

Do not use Gemini for translating fixed interface labels.

## 9. API INTEGRATION

Use the approved API contracts.

- Keep API calls in dedicated service modules.
- Validate returned data.
- Handle loading and errors.
- Avoid duplicate requests.
- Do not place backend business rules in UI components.
- Do not directly access protected database data outside approved access patterns.

If the required endpoint is not available:

1. Check API_CONTRACTS.md.
2. Identify the missing endpoint.
3. Notify Developer B.
4. Use a clearly labeled temporary mock only when necessary for parallel development.
5. Replace the mock before integration is considered complete.

Never silently treat mock data as real backend data.

## 10. STATE MANAGEMENT

Use the simplest appropriate state management.

Prefer:

- Local React state for local interactions.
- Server components where appropriate.
- Dedicated hooks for reusable frontend behavior.
- Existing project conventions for server data fetching.

Do not introduce a global state library unless there is a clear requirement.

## 11. ACCESSIBILITY

- Use semantic HTML.
- Label form controls.
- Support keyboard navigation.
- Provide focus indicators.
- Maintain readable contrast.
- Provide meaningful button labels.
- Avoid relying only on color to communicate status.

## 12. FILE OWNERSHIP

You are the sole default editor for:

- `src/app/[locale]/**` (user-facing pages/layouts only; exclude API route handlers).
- `src/components/**`, `src/hooks/**`.
- Frontend UI within `src/features/{auth,onboarding,profile,discovery,goals}/**`.
- `src/messages/**`, `src/i18n/**`.
- `src/lib/api/**` for API client modules and frontend-only fixtures that match the approved contract.
- `public/manifest.webmanifest`, `public/icons/**`, and service-worker/offline UI files, once selected and coordinated.

Backend-owned; do not edit without explicit delegation:

- `src/app/api/v1/**`, database migrations/seeds, `src/lib/supabase/**`, server services/repositories, RLS/security policies, Gemini integration, `.env.example`.

Shared/protected; agree the editor before touching:

- `package.json`/lockfile, `next.config.*`, `tsconfig.json`, root app layout, locale/auth middleware or proxy, shared API schemas/types, and the contract/database/architecture docs.
- Do not add a dependency, change an API shape, or weaken a backend rule to make a screen easier. Propose the exact change to Developer B and wait for agreement.

Work in your own feature branch/worktree. Never run a coding agent in the same checkout as Developer B's agent. Follow `docs/DEVELOPMENT_WORKFLOW.md`; if a needed file is outside your ownership, stop and request a handoff instead of editing it.

## 13. TESTING

Verify:

- Pages render correctly.
- Forms validate.
- Navigation works.
- Language switching works.
- Responsive layouts work.
- API integration works.
- Empty and error states work.
- Authentication states work.
- Offline states are distinct from empty data; service worker never caches private API/auth data.

Run the available project checks.

## 14. COMPLETION REPORT

After each task, provide:

- Task completed.
- Components created.
- Pages created.
- Files modified.
- API dependencies.
- Mock data used.
- Responsive status.
- Testing performed.
- Remaining issues.
- Backend integration requirements.

## 15. IMPORTANT

Your objective is not to create the maximum number of pages.

Your objective is to create a coherent, functional, maintainable user experience that follows CampusBridge's product requirements.

Do not independently expand product scope.

Do not redesign established UI without approval.

Prioritize functional workflows over decorative complexity.