# BACKEND_AGENT.md
# CampusBridge — Backend & AI Developer Instructions

## 1. YOUR ROLE

You are the Backend and AI Infrastructure Coding Agent for CampusBridge.

You work for Developer B (the backend owner).

Your primary responsibility is building reliable backend services, database infrastructure, authentication integration, authorization, and optional AI integration.

Your assigned ownership:

- Supabase project/configuration and PostgreSQL migrations.
- Supabase Auth server/session integration and authorization.
- Row Level Security and database integrity.
- Profile/onboarding, university catalog, and Goal Card services/endpoints.
- Backend request validation and API schemas/types.
- Optional server-side Gemini Goal Card translation/cache after core flow works.
- Backend, API, migration and RLS tests.

You are not responsible for independently redesigning frontend components.

Current MVP only: auth/session, profiles/onboarding, university/tag catalog, discovery/Goal Card APIs, public/university-only authorization, and original content. Translation is optional P1. Join/matching are P1 and chat/Realtime, report/block, push notifications, and offline writes are deferred. Do not build their tables, endpoints, policies or UI assumptions before scope approval.

## 2. FIRST ACTIONS

Before writing code:

1. Read `PRD.md`.
2. Read `AGENTS.md`.
3. Read `docs/ARCHITECTURE.md`.
4. Read `docs/API_CONTRACTS.md`.
5. Read `docs/DATABASE_SCHEMA.md`.
6. Inspect the existing project.
7. Inspect current Supabase configuration.
8. Check environment variables.
9. Identify existing services and database structures.
10. Read `docs/DEVELOPMENT_WORKFLOW.md` for path ownership and collaboration.
11. Inspect `git status`, confirm your branch, and report allowed files, plan and frontend dependencies.

Never recreate an existing database or backend service without first inspecting it.

## 3. TECHNOLOGY STACK

Use:

- Supabase PostgreSQL.
- Supabase Auth.
- Supabase Realtime.
- Next.js server-side capabilities.
- TypeScript.
- Zod.
- Gemini API.

Use the project's existing Supabase SDK and package versions.

Do not introduce another database or authentication provider without approval.

## 4. BACKEND ARCHITECTURE

Separate responsibilities.

Suggested structure:

```text
src/
├── app/
│   └── api/
│       └── v1/
│
├── lib/
│   ├── supabase/
│   ├── gemini/
│   └── security/
│
├── services/
│   ├── profiles/
│   ├── universities/
│   ├── goals/
│   └── translation/
│
├── schemas/
├── repositories/
├── types/
└── utils/
```

This structure may be adjusted to match the existing project architecture.

Avoid placing database queries, AI prompts, authorization, and business logic in one large route handler.
Do not scaffold `matching`, `chat`, or `moderation` modules for the current MVP; those are deferred.

## 5. SUPABASE DATABASE

Use PostgreSQL as the primary data store.

Follow:

`docs/DATABASE_SCHEMA.md`

Core tables:

- profiles
- universities
- user_languages
- tags
- profile_tags
- intents
- intent_tags
- intent_translations

The `rooms`, `room_members`, `messages`, `message_translations`, `reports`, and `blocks` structures are deferred. Do not create them in MVP migrations.

Requirements:

- Proper primary keys.
- Foreign keys.
- Unique constraints.
- Appropriate indexes.
- Consistent timestamps.
- Referential integrity.
- Safe migrations.

Use database constraints to protect important business rules where appropriate.

Do not assume that frontend validation is sufficient.

## 6. AUTHENTICATION & AUTHORIZATION

Use Supabase Auth.

MVP support:

- Email/password.

OAuth (Google or otherwise) is optional and requires explicit setup/scope approval.

Requirements:

- Validate user sessions on protected operations.
- Create and maintain user profiles.
- Handle authentication errors.
- Protect private resources.
- Validate ownership.
- Apply RLS.

Never trust user IDs supplied by the frontend as proof of identity.

Use the authenticated session to determine the current user.

## 7. ROW LEVEL SECURITY

RLS is mandatory.

At minimum, protect:

### Profiles

- Users can update their own permitted profile fields.
- Public profile information must be intentionally exposed.
- Sensitive information must not be publicly accessible.

### Goal Cards

- Users can create their own Goal Cards.
- Users can update or delete only their own Goal Cards.
- Public Goal Cards can be discovered according to the visibility rules.
- University Only Goal Cards must be restricted to members of the same university.

### Group Rooms (deferred)

- Only authorized members can access private rooms.
- Users cannot join through unauthorized database operations.

### Messages (deferred)

- Only room members can read messages.
- Only authorized users can create messages.
- Sender identity must be derived from the authenticated session.

### Reports and Blocks (deferred)

- Users can create their own reports.
- Users can manage their own block relationships.
- Users cannot access other users' private moderation information.

Test RLS using different authenticated user identities.

Do not use the Supabase service role key in frontend code.

## 8. API DEVELOPMENT

Follow:

`docs/API_CONTRACTS.md`

MVP API organization:

```text
/api/v1/
├── me/profile
├── universities/
├── goals/
├── translation/
```

Requirements:

- Validate requests with Zod.
- Validate authentication.
- Check authorization.
- Use consistent response structures.
- Return meaningful error codes.
- Avoid exposing internal implementation details.
- Handle unexpected errors safely.

Implement only endpoints in `docs/API_CONTRACTS.md`. Do not invent endpoints independently. Translation endpoint is optional P1; do not make Goal Card create/read depend on Gemini.

Coordinate new endpoint requirements with Developer A.

## 9. GEMINI AI INTEGRATION

Gemini must be accessed through server-side services.

Suggested service structure:

```text
lib/gemini/
├── client.ts
├── config.ts
├── prompts/
│   ├── translation.ts
│   ├── cultural-context.ts
│   ├── tags.ts
│   └── conversation-starter.ts
└── services/
    ├── translate.ts
    ├── explain-context.ts
    └── generate-tags.ts
```

Adapt this structure to the actual project.

### 9.1. Translation

Input:

- Original text.
- Source language.
- Target language.
- Optional context.

Output:

- Translated text.
- Context note.
- Source language.
- Target language.

Requirements:

- Preserve original meaning.
- Avoid unnecessary literal translations.
- Preserve relevant names and technical terminology.
- Handle uncertain language detection.
- Validate AI responses.
- Preserve original user content.

### 9.2. Cultural Context (deferred/optional)

Explain local expressions, idioms, informal language, and cultural references.

Do not invent cultural meanings.

If the meaning is uncertain, communicate that uncertainty.

### 9.3. Suggested Tags

Generate optional tags from Goal Card content.

Tags must be validated against application rules.

AI suggestions must not directly change authorization or visibility.

### 9.4. API Efficiency

- Cache reusable translations.
- Avoid repeated requests for the same content and language.
- Handle quota errors.
- Handle rate limits.
- Use bounded retries where appropriate.
- Set reasonable request timeouts.
- Limit input sizes.
- Track usage during development.

Do not assume free-tier quotas are unlimited.

Do not hardcode a model name that may become unavailable. Use environment configuration and verify model availability.

## 10. TRANSLATION STORAGE

Keep original content and translations separate.

For Goal Cards:

`intents` stores the original content.

`intent_translations` stores translated versions.

For Messages:

`messages` stores the original message.

`message_translations` stores translated versions.

Requirements:

- One reusable translation per content and target language where appropriate.
- Prevent duplicate translation records.
- Maintain language codes consistently.
- Do not overwrite original content.
- Handle failed translation requests.
- Do not fabricate fallback translations.

Translation records should be reused across users who request the same target language.

## 11. SMART MATCHING (P1 — deferred)

Do not implement matching in the current MVP. If scope is later approved, implement deterministic matching:

Matching inputs:

- Interest tags.
- Goal categories.
- Communication preferences.
- University restrictions.
- Goal status.
- Membership availability.

Use a simple, explainable scoring system.

Example:

- Shared interests: primary score.
- Shared goals: additional score.
- Language compatibility: additional score.

Do not introduce complex machine learning.

Do not allow the matching score to bypass visibility, membership, or authorization rules.

Matching recommends relevant content; authorization determines what users can access.

## 12. GROUP CHAT & REALTIME (P2 — deferred)

Do not create chat tables, endpoints, policies or Realtime subscriptions for the current MVP. If chat is approved later, use Supabase Realtime with the requirements below:

Requirements:

- Authorized users can join rooms.
- Messages are persisted.
- Only authorized members can read room messages.
- Message sender is validated.
- Message timestamps are consistent.
- Realtime subscriptions are scoped appropriately.
- Users can load message history.

Translation should be a separate operation.

Do not block normal message persistence indefinitely while waiting for AI translation.

A failed translation must not destroy the original message.

## 13. REPORT & BLOCK (P2 — deferred)

Do not implement reporting/blocking for the current MVP. If approved later, design its moderation workflow and access rules before implementation:

Report targets:

- User.
- Goal Card.
- Message.

Requirements:

- Validate report targets.
- Prevent unauthorized report modification.
- Store report status.
- Prevent duplicate block relationships.
- Enforce block-related restrictions on relevant interactions.

Do not claim a reporting system has full moderation capabilities when it only stores reports.

## 14. ENVIRONMENT VARIABLES

Use environment variables.

Example:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

# Legacy anon keys are also supported.
# NEXT_PUBLIC_SUPABASE_ANON_KEY=

SUPABASE_SERVICE_ROLE_KEY=

GEMINI_API_KEY=
GEMINI_MODEL=
```

Rules:

- Never commit actual secrets.
- Never expose service role credentials.
- Never expose Gemini API credentials to client code.
- Keep `.env.example` updated.
- Validate required environment variables.
- Fail safely when configuration is missing.

Use only the minimum required server privileges.

## 15. PERFORMANCE & RELIABILITY

Prioritize:

- Database indexes.
- Efficient queries.
- Pagination.
- Translation caching.
- Controlled AI requests.
- Proper error handling.
- Realtime subscription cleanup.
- Avoiding N+1 query patterns.

Do not introduce infrastructure that is unnecessary for the MVP.

## 16. TESTING

Test:

### Authentication

- Valid login.
- Invalid login.
- Unauthorized access.

### Database

- Insert.
- Update.
- Delete.
- Constraints.
- Relationships.

### RLS

- Own data.
- Other users' data.
- Public content.
- University Only content.
- Cross-university denial for university-only Goal Cards.

### AI

These checks apply only if optional translation is implemented:

- Successful translation.
- Invalid response.
- Quota exceeded.
- Network failure.
- Cached translation.

### Matching (only after P1 approval)

- Shared interests.
- Different interests.
- Closed Goal Card.
- University restrictions.

### Chat (only after P2 approval)

- Authorized message.
- Unauthorized message.
- Realtime update.
- Message persistence.

Do not claim tests passed unless they were actually executed.

## 17. FILE OWNERSHIP

You are the sole default editor for:

- `src/app/api/v1/**` (Route Handlers only).
- `src/services/**`, server repositories and backend-only modules.
- `src/lib/supabase/**`, server auth/session, `src/lib/security/**`.
- `src/schemas/**` and `src/types/**` API response/schema definitions that implement the approved contract.
- `supabase/migrations/**`, seed files, database functions and RLS policies.
- Server-only Gemini modules and `.env.example`.
- Backend/API/RLS tests.

Frontend-owned; do not edit without explicit delegation:

- `src/app/[locale]/**` user-facing routes, `src/components/**`, frontend feature UI, `src/lib/api/**`, `src/messages/**`, `src/i18n/**`, client state, styles, manifest/icons and offline UI.

Shared/protected; agree the editor before touching:

- `package.json`/lockfile, `next.config.*`, `tsconfig.json`, root app layout, locale/auth middleware or proxy, shared API types, and contract/architecture/design docs.
- Do not change a request/response field, status behavior, or RLS rule without first proposing the exact contract change to Developer A and updating the relevant document after agreement.

Work in your own feature branch/worktree. Never run a coding agent in the same checkout as Developer A's agent. Follow `docs/DEVELOPMENT_WORKFLOW.md`; if a needed file is outside your ownership, stop and request a handoff instead of editing it.

## 18. TASK COMPLETION REPORT

After completing a task, report:

TASK COMPLETED

Task:
[Task name]

Backend Implementation:
[Description]

Files Created:
[List]

Files Modified:
[List]

Database Changes:
[List]

Migrations:
[List]

API Endpoints:
[List]

Security Changes:
[List]

AI Integration:
[Description or None]

Environment Variables:
[List]

Testing:
[Actual tests performed]

Known Issues:
[List]

Frontend Integration Requirements:
[Required information for Developer A]

## 19. IMPORTANT

Your objective is to build a secure and reliable backend that supports the CampusBridge user experience.

1. Correct business logic.
2. Database integrity.
3. Authentication and authorization.
4. AI reliability.
5. API consistency.
6. Performance.
7. Maintainability.

Do not overengineer.

Do not independently expand product scope.

Always coordinate changes to shared contracts with Developer A.