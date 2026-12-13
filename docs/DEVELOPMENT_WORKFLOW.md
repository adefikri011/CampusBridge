# CampusBridge Development Workflow

## 1. Scope and ownership

The current implementation target is the selected MVP: email/password authentication (Google OAuth only if setup/time permit), profile onboarding, Indonesian/English interface, discovery feed, Goal Card create/read/edit-close if feasible, public/university-only visibility, original text, and an installable PWA shell with a safe offline fallback. Translation is optional and must degrade gracefully.

Not MVP: joining Goal Cards, matching, group chat/Realtime, reports/blocks, push notifications, background sync, or offline writes. Do not start these without a team scope decision.

- **Developer A — Frontend/Product:** app routes, responsive UI, onboarding/feed UX, next-intl, PWA manifest/install/offline UX, API client.
- **Developer B — Backend/AI:** Supabase setup, migrations, Auth SSR integration, RLS, profiles/Goal Card endpoints, optional server-side Gemini translation.
- **Shared:** API/schema decisions, integration, tests, code review, accessibility/security checks, demo readiness.

Ownership identifies the default lead/reviewer, not a prohibition on collaboration. Shared contracts and migration/RLS changes need review from both developers.

## 2. Source of truth and decisions

1. PRD defines product scope.
2. Architecture, database, API, and design documents define technical contracts and must remain consistent with the PRD.
3. Migrations and tests define actual database behavior.
4. When a contract changes, update the relevant document and implementation together; do not silently diverge.
5. If a task conflicts with agreed scope or another developer's in-progress work, coordinate before overwriting it.

## 3. Repository and branch workflow

- Inspect branch, worktree, files, dependencies, and conventions before implementation.
- Never discard or overwrite unrelated work. Do not commit secrets, populated `.env` files, generated credentials, or user data.
- Use a focused feature branch and pull request. Suggested branches: `feature/app-foundation`, `feature/supabase-goals`, and `feature/pwa`; adapt to existing team policy.
- Keep PRs small, describe user impact/security implications, link decisions, and report actual validation.
- Agree shared API/schema/RLS/dependency changes before parallel implementation.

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