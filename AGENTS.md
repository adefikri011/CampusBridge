# AGENTS.md
# CampusBridge — Global AI Agent Instructions

## 1. PROJECT IDENTITY

You are working on CampusBridge, an AI-powered international student community platform.

Product tagline:

"Connect beyond borders. Understand beyond languages."

The platform helps university students from different countries discover shared interests, communicate across language barriers, and build meaningful communities.

This is a collaborative two-developer project using AI-assisted development (Vibe Coding).

Your job is to implement assigned tasks while maintaining consistency, code quality, security, and extensibility.

## 2. SOURCE OF TRUTH

Before making any changes, inspect these documents:

1. `PRD.md`
2. `AGENTS.md`
3. `docs/ARCHITECTURE.md` (if available)
4. `docs/API_CONTRACTS.md` (if available)
5. `docs/DATABASE_SCHEMA.md` (if available)
6. `docs/DESIGN_SYSTEM.md` (if available)
7. `docs/DEVELOPMENT_WORKFLOW.md` (if available)

Priority rules:

- PRD defines product requirements.
- AGENTS.md defines global development rules.
- ARCHITECTURE.md defines technical boundaries.
- API_CONTRACTS.md defines frontend/backend communication.
- DATABASE_SCHEMA.md defines database structure.
- DESIGN_SYSTEM.md defines UI standards.

If two documents conflict, do not silently choose one. Report the conflict and request clarification.

Do not invent missing requirements.

## 3. TECHNOLOGY STACK

Use the existing project configuration.

Approved primary stack:

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide Icons
- Supabase PostgreSQL
- Supabase Auth
- Supabase Realtime
- Gemini API
- next-intl
- Zod

Additional dependencies require a clear technical reason.

Do not replace existing technologies without approval.

Do not install unnecessary libraries.

## 4. GENERAL DEVELOPMENT PRINCIPLES

### 4.1. Understand Before Coding

Before implementing a task:

1. Inspect the current codebase.
2. Identify existing components and utilities.
3. Understand related modules.
4. Check dependencies.
5. Identify potential integration conflicts.
6. Explain your implementation plan briefly.

Do not start rewriting existing files without understanding their purpose.

### 4.2. Keep the Architecture Clean

- Keep components focused.
- Separate business logic from presentation.
- Separate API logic from UI components.
- Use reusable components where appropriate.
- Avoid duplicated functionality.
- Avoid oversized files.
- Use clear naming conventions.
- Keep types explicit.
- Avoid unnecessary abstraction.

### 4.3. TypeScript Rules

- Use TypeScript for application code.
- Avoid `any`.
- Use proper interfaces and types.
- Validate external data.
- Handle nullable values.
- Avoid unsafe type assertions.

### 4.4. Error Handling

Every important operation must account for:

- Loading state.
- Success state.
- Error state.
- Empty state.
- Invalid input.
- Network failure.

Never silently ignore errors.

### 4.5. Reusability

Before creating a new component, utility, hook, or service, check whether an equivalent already exists.

Reusable functionality should have a shared implementation.

Examples:

- Toast notifications.
- Form validation.
- Authentication checks.
- API response handling.
- Translation utilities.
- Loading indicators.

Do not create multiple versions of the same functionality.

## 5. DESIGN REQUIREMENTS

CampusBridge must feel like a polished international technology product.

Design principles:

- Clean and modern.
- Professional and minimal.
- Consistent spacing.
- Clear typography.
- Restrained color palette.
- Responsive layout.
- Accessible controls.
- Meaningful interactions.

Avoid:

- Generic AI-generated dashboard aesthetics.
- Excessive gradients.
- Excessive shadows.
- Unnecessary animations.
- Random decorative elements.
- Inconsistent card styles.
- Unnecessary UI complexity.

Follow `docs/DESIGN_SYSTEM.md`.

Do not redesign established components unless the task explicitly requires it.

## 6. SECURITY REQUIREMENTS

Security is mandatory.

- Never expose secret keys in client-side code.
- Never expose Gemini API credentials to the browser.
- Use environment variables.
- Validate input on the server.
- Enforce Supabase Row Level Security.
- Verify authorization on sensitive operations.
- Do not trust user-provided IDs.
- Do not rely on frontend visibility restrictions for access control.
- Prevent unauthorized access to private groups and messages.
- Do not expose private user information.
- Never treat AI output as an authorization decision.

Use server-side authorization for all protected resources.

## 7. AI INTEGRATION RULES

Gemini is used for:

- Translation.
- Cultural context explanations.
- Suggested tags.
- Conversation starters.
- Additional AI features when approved.

Rules:

1. All Gemini requests must go through server-side services.
2. Keep prompts centralized and maintainable.
3. Validate AI responses.
4. Handle malformed responses.
5. Handle rate limits and API errors.
6. Avoid unnecessary repeated requests.
7. Store reusable translation results.
8. Preserve original user content.
9. Do not allow AI to determine access permissions.
10. Do not invent translation results when an API request fails.

## 8. INTERNATIONALIZATION RULES

CampusBridge has two separate language systems.

### Interface Language

Managed through next-intl.

Initial supported languages:

- Indonesian (`id`)
- English (`en`)

Translation files must use consistent keys.

### Communication Language

Managed through user preferences and translation services.

Requirements:

- Preserve original text.
- Store translated text separately.
- Use language codes consistently.
- Do not assume interface language equals communication language.
- Design the system to support additional languages later.
- Prepare for right-to-left languages such as Arabic.

Do not mix UI translation logic with AI content translation.

## 9. DATABASE RULES

- Follow DATABASE_SCHEMA.md.
- Use proper foreign keys.
- Add appropriate indexes.
- Use unique constraints where needed.
- Handle timestamps consistently.
- Avoid duplicated data unnecessarily.
- Use migrations for schema changes.
- Do not modify production schema manually.
- Apply RLS to user-related tables.
- Check existing tables before creating new ones.

Any schema modification must be documented.

## 10. API RULES

- Follow API_CONTRACTS.md.
- Use consistent request and response formats.
- Validate requests using Zod.
- Handle authentication and authorization.
- Return meaningful errors.
- Do not expose internal secrets or sensitive information.
- Avoid unnecessary endpoints.
- Document new endpoints.

Never invent an API response structure independently.

## 11. COLLABORATION RULES

There are two developers:

Developer A — Frontend (teammate):
Owns user-facing locale routes, UI/components, onboarding/profile/feed/Goal Card presentation, i18n, responsive/accessibility behavior, API client, and PWA UX.

Developer B — Backend (project owner):
Owns Supabase, database/migrations/RLS, auth/session server integration, API routes/services/validation, and optional server-side Gemini translation.

The detailed file allowlist, shared-file decision process, task handoff card, branch/worktree protocol, and integration handshake live in `docs/DEVELOPMENT_WORKFLOW.md`. That document is authoritative; agent instructions must remain consistent with it.

- Each developer uses their own feature branch and separate Git worktree or clone for parallel coding.
- Never run two coding agents against the same checkout or have two agents edit the same file concurrently.
- Before agent edits, specify task, owner, branch, allowed paths, forbidden paths, contract dependency, acceptance criteria, and tests.
- Shared API/schema/RLS/auth/config/dependency changes require agreement before implementation.
- If an agent needs a file outside its ownership, it must stop and request a handoff; it must not make an unapproved cross-owner edit.
- Use pull requests for integration. `main` is not a coding branch.

Do not overwrite another developer's work or make assumptions about unfinished modules.

## 12. GIT RULES

- Work on assigned feature branches.
- Never force-push shared branches without permission.
- Do not commit secrets.
- Do not commit `.env` files.
- Keep commits focused.
- Review changes before merging.
- Do not merge code that has known critical errors.

Suggested branches:

- `main`
- `feature/frontend-mvp`
- `feature/backend-mvp`
- Optional focused follow-up branches; coordinate integration through reviewed pull requests.

Use separate worktrees/clones for concurrent branches. Never switch or remove a worktree containing another developer's uncommitted changes. Inspect `git worktree list` before creating/reusing worktrees.

## 13. TESTING REQUIREMENTS

After implementing a task:

1. Run relevant type checks.
2. Run linting.
3. Run available tests.
4. Check affected pages or endpoints.
5. Verify loading and error states.
6. Check authorization where applicable.
7. Report remaining issues.

Do not claim tests passed if they were not executed.

## 14. TASK EXECUTION RULES

For each assigned task:

STEP 1 — Inspect

Understand existing implementation.

STEP 2 — Plan

Identify files and dependencies that need changes.

STEP 3 — Implement

Make the smallest coherent changes needed.

STEP 4 — Verify

Run appropriate checks.

STEP 5 — Report

Explain what changed and what remains.

Do not perform unrelated refactoring while implementing a task.

Do not expand scope without approval.

## 15. TASK COMPLETION REPORT

Every completed task must end with:

TASK COMPLETED

Task:
[Task name]

Implementation:
[What was implemented]

Files Created:
[List]

Files Modified:
[List]

Dependencies:
[List or None]

Database Changes:
[List or None]

API Changes:
[List or None]

Testing:
[Actual checks performed]

Known Issues:
[List or None]

Integration Notes:
[Information required by the other developer]

## 16. FINAL DEVELOPMENT PRINCIPLE

Build CampusBridge as a real product, not merely a hackathon prototype.

Prioritize:

1. Working functionality.
2. Reliable user experience.
3. Security.
4. Maintainable architecture.
5. Extensibility.
6. Visual polish.

Keep the implementation simple enough for a two-person team while ensuring that future development does not require rebuilding the entire application.

Always follow the assigned task and the documented product requirements.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
