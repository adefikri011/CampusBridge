# CampusBridge Architecture

**Status:** MVP implementation baseline
**Product scope:** MVP scope confirmed by the team; deferred features are listed separately.

## 1. Goals and boundaries

The MVP is a responsive, installable web application for international students. It supports account access, profile onboarding, a discovery feed, creating/viewing Goal Cards, public/university-only visibility, and original content with optional translation.

Use the approved stack: Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Supabase Auth/PostgreSQL, next-intl, Zod, and Gemini through server-only code. Use existing package versions after scaffolding. Do not select a PWA package until the Next.js version and deployment target are known.

Joining goals, matching, group chat/Realtime, reports, blocks, push notifications, offline writes, and AI moderation are deferred. Do not present them as working features.

## 2. System context and request flow

```text
Browser / installed PWA
  ├─ Next.js UI (locale routes, server-rendered pages, client interactions)
  ├─ Service worker (app shell and static assets only)
  └─ HTTPS
       ├─ Next.js Route Handlers / server services
       │    ├─ Supabase Auth + PostgreSQL (user-scoped session)
       │    └─ Gemini API (server-only, optional translation)
       └─ Supabase Auth endpoints (official client/SSR integration)
```

1. Supabase Auth handles identity. Use the supported Supabase SSR integration so the server validates the session from secure cookies.
2. next-intl handles interface locales (`id`, `en`); communication language remains a separate preference.
3. Application requests use typed Route Handlers/services. Validate params and bodies with Zod; derive actor identity from the verified session, never a submitted user ID.
4. Supabase operations use the user's session so PostgreSQL RLS remains authoritative. Never expose a service-role key to the browser. If a narrowly scoped server operation requires it, explicitly authorize the session and resource first.
5. Visibility is enforced by PostgreSQL RLS and server queries. UI filtering is only a usability layer.
6. Translation is an optional server-side operation. Original text remains available when Gemini is unconfigured, unavailable, rate-limited, or returns invalid data.

## 3. Application boundaries

- **UI:** locale-aware pages, accessible components, loading/empty/error states, and interaction state. No database credentials, authorization decisions, or Gemini prompts in client bundles.
- **Route Handlers:** HTTP parsing, authentication, Zod validation, status/error mapping, and response serialization. Keep handlers thin.
- **Services:** profile/Goal Card rules, visibility checks, translation orchestration, typed Supabase operations.
- **Supabase:** source of truth for identity and persisted data; enforce access with RLS as well as server checks.
- **University catalog:** search the Hipo public university directory over HTTPS from the server and cache only bounded search results in Supabase. Use the service-role key only for this catalog cache after authenticating the caller; never use it for user profile or Goal Card operations. The directory is not proof of enrollment.
- **Gemini:** optional content transformation only. Output never grants access or changes visibility.
- **next-intl:** interface copy only, not user-generated content translation.

Suggested layout (adapt to generated project conventions):

```text
src/
├── app/[locale]/
├── app/api/v1/
├── components/
├── features/{auth,profile,discovery,goals}/
├── i18n/
├── lib/{supabase,security,validation}/
├── lib/api/
├── messages/{id,en}.json
├── services/{profiles,goals,translation}/
├── schemas/
└── types/
public/
├── icons/
└── manifest.webmanifest
```

Backend owns server business services and schemas; frontend owns the API client under `src/lib/api/**` and UI. Keep database access out of browser modules.

## 4. PWA requirements and cache policy

The PWA is an installable enhancement to the same web app, not a second client or source of truth.

- Provide a valid manifest with app name/short name, `start_url`, standalone display mode, theme/background colors, and appropriate 192px/512px icons.
- Serve over HTTPS outside localhost. Register the service worker only in production (or an explicitly configured PWA test environment). Document update and reload behavior.
- Provide a branded offline fallback. Cache only the app shell and versioned, content-hashed static assets using bounded caches and explicit update/cleanup behavior.
- Never cache API responses, Supabase Auth/session endpoints, private HTML/RSC, profiles, Goal Cards, translations, or other authenticated content. Do not use stale-while-revalidate for private data.
- Offline mode is limited to the shell/fallback and already loaded in-memory UI. Do not queue writes, silently retry mutations, or claim feed data is available offline.
- Show an offline/network error state for unavailable data, distinct from an empty feed, with explicit retry when online.
- Push notifications, background sync, and offline Goal Card creation are out of MVP scope.
- Installation prompts are contextual and dismissible; core website usage must not depend on installation.

This conservative policy reduces shared-device cache leakage and stale visibility decisions.

## 5. Security and reliability

- Use HTTPS in deployed environments and secure, httpOnly session cookies through the supported SSR integration.
- Supabase URL and publishable/anon key may be public as intended by Supabase; service-role and Gemini keys remain server-only.
- Validate identifiers, lengths, enum values, pagination, and request bodies with Zod.
- Enable RLS on every user-related table. Test at least two users from different universities.
- Bound/rate-limit translation requests before public launch; set timeouts and handle provider failures explicitly.
- Do not log secrets, auth tokens, full private content, or unnecessary personal data.
- Every important operation has loading, success, empty, offline, and error states. Translation failure never blocks reading or publishing original text.

## 6. Environment and deployment

When setup begins, document actual environment variable names in `.env.example` using placeholders only. Expected server configuration includes Supabase URL, publishable/anon key, service-role key only if required by a server operation, and Gemini API key. Keep server secrets out of public client configuration.

Deploy Next.js to the team's selected HTTPS host and provision Supabase separately. Verify service-worker scope, manifest/icon URLs, locale start URL, and cache behavior on the deployment origin. Do not assume hosting-specific cache behavior for private routes.

## 7. Deferred architecture

Joining a Goal Card requires membership schema and authorization rules; chat requires room/message schemas, Realtime authorization, moderation and retention rules; reporting/blocking require private moderation workflows. Matching requires explicit scoring and privacy rules. Design and approve these contracts before adding modules or tables.