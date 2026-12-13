# CampusBridge Development Workflow

## 1. Scope and ownership

The current implementation target is the selected MVP: email/password authentication (Google OAuth only if setup/time permit), profile onboarding, Indonesian/English interface, discovery feed, Goal Card create/read/edit-close if feasible, public/university-only visibility, original text, and an installable PWA shell with a safe offline fallback. Translation is optional and must degrade gracefully.

Not MVP: joining Goal Cards, matching, group chat/Realtime, reports/blocks, push notifications, background sync, or offline writes. Do not start these without a team scope decision.

### Developer A — Frontend (teammate)

Owns the user-facing experience and consumes the agreed contracts:

- Locale-aware Next.js pages/layouts under `src/app/[locale]/**`, excluding API routes.
- UI components, design tokens, navigation, forms, client-side state, accessibility and responsive behavior.
- Frontend feature UI for auth, onboarding/profile, discovery and Goal Cards.
- `src/i18n/**` and `src/messages/{id,en}.json`.
- Frontend-only fixtures used temporarily for parallel work.
- PWA manifest/icons, install UX, offline screen and service-worker behavior, after coordinating changes to shared Next.js config.
- UI/unit tests and browser-level checks for owned screens.
- Frontend API client code under `src/lib/api/**`; it consumes the published backend contract and does not access the database directly.

Does not own database schema/migrations/RLS, server authorization/business rules, API route handlers, Supabase server clients, Gemini secrets/prompts, or production API response shapes.

### Developer B — Backend (you)

Owns data, server behavior, security and provider integrations:

- Supabase project/configuration, `supabase/migrations/**`, seeds and database/RLS tests.
- Server API routes under `src/app/api/v1/**`, server services, repositories and request validation.
- `src/lib/supabase/**`, server auth/session integration and authorization/security helpers.
- API schemas and response types that implement `docs/API_CONTRACTS.md`.
- Shared API contract/schema definitions under `src/schemas/**` and `src/types/**`; frontend consumes these and requests changes rather than editing them independently.
- `.env.example` and server-only Gemini translation integration when enabled.
- API/integration tests, RLS verification and backend deployment configuration.

Does not own page/component design, navigation, interface translations, client interaction state, or the service-worker UI/visual experience.

### Shared and protected files

These are not “free to edit.” One owner must be assigned in the task before touching them; the other developer reviews the change:

| Files/area | Default editor | Required coordination |
|---|---|---|
| `PRD.md`, `docs/API_CONTRACTS.md`, `docs/DATABASE_SCHEMA.md`, `docs/ARCHITECTURE.md` | Requesting feature owner | Both approve contract/security changes before code uses them |
| `package.json` and lockfile | Developer A for frontend dependencies; Developer B for backend-only dependency proposals | Ask first, explain why, one dependency change per PR where practical |
| `next.config.*`, `tsconfig.json`, root app layout, locale/auth middleware or proxy | Assigned per task | Both review; never edit concurrently |
| `src/schemas/**`, API response types and shared `src/types/**` | Developer B | Developer A confirms UI needs before merge |
| Frontend API client under `src/lib/api/**` | Developer A | Must match published API contract; report missing/changed server behavior |
| `.env.example`, deployment secrets/config | Developer B | Developer A requests additions; never share actual secret values |
| `README.md`, `AGENTS.md`, agent instructions | Assigned per documentation task | Notify the other developer; keep links and role boundaries aligned |

The exact paths may be adapted after scaffolding, but ownership must be updated here before the new path is edited. Ownership identifies the default editor/reviewer; it does not prevent collaboration.

## 2. Source of truth and decisions

1. PRD defines product scope.
2. Architecture, database, API, and design documents define technical contracts and must remain consistent with the PRD.
3. Migrations and tests define actual database behavior.
4. When a contract changes, update the relevant document and implementation together; do not silently diverge.
5. If a task conflicts with agreed scope or another developer's in-progress work, coordinate before overwriting it.
6. `docs/DEVELOPMENT_WORKFLOW.md` is the authoritative ownership and handoff map. Agent files may summarize it but must not contradict it.
7. Any task that changes an API, schema, RLS rule, shared type, dependency, or authentication/PWA configuration requires an explicit agreement before coding.

## 3. Repository and branch workflow

- Inspect branch, worktree, files, dependencies, and conventions before implementation.
- Never discard or overwrite unrelated work. Do not commit secrets, populated `.env` files, generated credentials, or user data.
- Never let both developers or their AI agents edit the same checkout/branch at the same time. Use separate Git worktrees or separate clones for concurrent work.
- Keep `main` as the integration branch: do not code directly on it, do not force-push, and do not merge your own change without review.
- Suggested independent branches: `feature/frontend-mvp` for Developer A and `feature/backend-mvp` for Developer B. Make task branches from the latest `origin/main`; use a focused follow-up branch if a task becomes large.
- Before creating a worktree, inspect `git worktree list` and existing branches so nobody reuses a branch already checked out elsewhere. Example, only when these paths/branch names are unused:

  ```bash
  git fetch origin
  git worktree add ../CampusBridge-frontend -b feature/frontend-mvp origin/main
  git worktree add ../CampusBridge-backend -b feature/backend-mvp origin/main
  ```

- Do not switch branches or remove a worktree while it contains uncommitted work. Never use reset/checkout to erase another person's changes.
- Keep PRs small, describe user impact/security implications, link decisions, and report actual validation.
- Agree API/schema/RLS/dependency changes before parallel implementation. Each PR lists its owner, allowed paths, contract dependency, checks and any integration follow-up.
- Merge backend contract/provider prerequisites and migrations before relying on them in the frontend. Rebase/update the other branch only after the owner has committed/pushed; resolve conflicts with the file owner.

### Before asking an AI agent to edit

Both developers give their agent the task, branch, allowed files, forbidden files, accepted contract/version, completion criteria, and checks. Ask it to inspect `git status` first. The agent must stop and report if a required change crosses ownership or contradicts a contract; it must not “helpfully” edit the other developer's files.

Suggested prompt:

> Implement only [task] on branch [branch]. You own [allowed paths]. Do not edit [protected/other-owner paths]. Follow [contract files]. If you discover a required cross-boundary change, stop and report the exact file/change needed instead of editing it. Verify [acceptance checks], report actual results, and leave unrelated changes untouched.

Never run two coding agents against the same checkout at once. Do not ask separate agents to make overlapping edits to shared configuration/contracts.

### Task handoff card

Record these fields in the issue/PR description or team task board before work begins:

```text
Task / owner / branch:
User-visible outcome:
Allowed files or paths:
Files explicitly out of scope:
API/schema contract and version:
Prerequisites / blocking tasks:
Acceptance criteria:
Tests/checks:
Temporary mock or fixture (if any), and removal condition:
Cross-owner review needed:
```

If there is no issue tracker, keep the same card in the PR description. Do not make a new tracking document that can drift.

## 4. Implementation sequence

1. Confirm this documentation and P0 acceptance criteria.
2. Scaffold Next.js/TypeScript using the approved stack; record actual versions and scripts.
3. Configure local environment from `.env.example` with placeholders; verify secrets are ignored.
4. Implement Supabase Auth session handling and profile onboarding.
5. Add migrations, catalog seed data, RLS, and cross-user visibility tests before building dependent feed UI.
6. Implement profile/Goal Card APIs and validate request/response shapes.
7. Build locale-aware responsive UI and connect the core user journey.
8. Add optional Gemini translation after original-content creation/read works.
9. Add manifest, icons, service worker, offline fallback, and strict cache exclusions; test the production build.
10. Run end-to-end checks with two accounts and prepare reproducible demo data/reset steps.

Do not implement the service worker before app routes and deployment origin are known. Document the tooling choice and verify no private response enters cache.

### Parallel work plan

1. **Agree first:** both developers confirm MVP scope, API contracts, database/RLS rules, endpoint field names, shared types, route/i18n strategy and dependency changes.
2. **Backend lane:** Developer B builds migrations/RLS and API/service behavior, and reports exact request/response behavior plus how it was tested.
3. **Frontend lane:** Developer A builds the interface against the frozen contract. Until the backend endpoint is available, use an explicitly named frontend-only fixture that matches the contract exactly; do not invent a second response shape or merge mock behavior into production.
4. **Integration gate:** Developer B marks an endpoint “ready for integration” only after it exists, authorization is checked, errors are documented and tests pass. Developer A replaces the fixture and verifies loading/empty/error/success states.
5. **Joint review:** test the same end-to-end user journey on an integration/staging build; file mismatches as contract changes rather than silently adapting one side.
6. **PWA gate:** Developer A owns the PWA experience; Developer B reviews the cache boundary/security behavior. Both verify no authenticated API/data is cached.

No developer should start a dependent task while its prerequisite contract or migration is still being changed.

## 5. Local setup and environment

- Follow scripts/package manager actually present; do not invent commands before scaffolding.
- Commit `.env.example` only with placeholders. Keep Gemini and Supabase service-role credentials server-only.
- Use a separate development Supabase project from production.
- Apply schema only through reviewed migrations; do not use ad-hoc production SQL.
- Keep seed/demo accounts and data non-sensitive and reproducible.

## 6. Validation gates

For each change, run the smallest applicable checks and report exact outcomes:

- Formatting/lint, type check, focused unit/integration tests.
- Production build for routing/PWA changes.
- Migration and RLS tests for database/access changes.
- Manual responsive and keyboard checks for UI changes.
- Two-account tests: public access, same-university access, cross-university denial, missing-profile denial, owner access, closed-card behavior.
- PWA checks: manifest resolves, service worker registers in production build, offline fallback appears, cached static files load, and private/API/auth responses are not cached.

Do not claim a check passed if it was not run. If tooling/tests do not yet exist, say so and add focused checks with the feature.

## 7. Integration and API changes

- Agree request/response changes in `API_CONTRACTS.md` before implementing both sides.
- Prefer shared Zod schemas/types where architecture allows; avoid duplicate shapes.
- A failed optional translation must not fail Goal Card create/read.
- Service-worker caching, client filtering, or hidden controls never replace authorization.
- Merge incrementally and resolve contract mismatches promptly.
- API changes follow this handshake: Developer A describes UI need and proposed fields → Developer B updates API contract/schema → both approve → Developer B implements and tests → Developer A integrates. For UI-only changes, do not wait on backend work.
- Database/RLS changes follow this handshake: Developer B proposes migration and policy tests → Developer A checks that the UI flow is supported → both agree → Developer B implements → Developer A validates the user flow. Frontend cannot work around a denied policy by querying with a privileged key.
- Any cross-owner request is a proposal first, not permission to edit. The owning developer implements it or explicitly delegates that exact file/change in writing.

## 8. Demo and release checklist

- Confirm clean install/build from documented setup and a stable HTTPS deployment.
- Prepare two users from different universities and both public/university-only cards.
- Verify private cards cannot be fetched across universities, including direct URL/API attempts.
- Demonstrate UI language switching independently of communication language.
- Show original text; if translation is enabled, show both successful output and graceful failure.
- Demonstrate PWA install/standalone UI where supported and offline fallback; explain feed and writes require network.
- Verify no secrets in repository/client bundle and no PII/API responses in service-worker cache.
- Record known limitations and a manual demo backup.

## 9. Completion report

Report task, implementation, files created/modified, dependencies, database/API changes, tests actually run, known issues, and integration notes. Include PWA cache behavior whenever service-worker scope or caching changes.