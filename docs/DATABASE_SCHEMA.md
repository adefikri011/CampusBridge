# CampusBridge Database Schema

**Status:** MVP schema baseline for migration design
**Database:** Supabase PostgreSQL

The MVP schema supports profiles/onboarding, discovery, Goal Cards, tags, and optional stored translations. It excludes join membership, matching scores, chat, reports, and blocks until those features are approved.

## 1. Conventions

- UUID primary keys with `gen_random_uuid()` unless keyed directly to `auth.users`.
- Store timestamps as UTC `timestamptz`; use `created_at` and `updated_at`.
- Use ISO 3166-1 alpha-2 country codes and normalized BCP 47 language tags (`id`, `en`, `zh`).
- Never store passwords; Supabase Auth owns credentials and sessions.
- All user-owned tables enable RLS and reference `auth.users(id)` or `profiles(id)`.
- Production schema changes only through reviewed, versioned SQL migrations.

## 2. MVP tables

### `universities`

| Column | Type | Constraints / purpose |
|---|---|---|
| `id` | `uuid` | Primary key, generated |
| `name` | `text` | Required, trimmed, 1–160 characters |
| `country_code` | `text` | Required, two uppercase letters |
| `website_url` | `text` | Optional valid URL |
| `created_at` | `timestamptz` | Required, defaults to now |

Use the community-maintained Hipo university directory as the search source. Cache only returned search results automatically in Supabase; do not bulk-import the directory or accept client-created universities. Directory membership does not verify enrollment or institutional affiliation.

### `profiles`

| Column | Type | Constraints / purpose |
|---|---|---|
| `id` | `uuid` | PK and FK to `auth.users(id)` with delete cascade |
| `full_name` | `text` | Required, trimmed, 1–80 characters |
| `avatar_url` | `text` | Optional URL |
| `university_id` | `uuid` | Required FK to `universities(id)` |
| `country_code` | `text` | Required, two uppercase letters |
| `bio` | `text` | Optional, at most 300 characters |
| `interface_language` | `text` | Required; `id` or `en` for MVP |
| `primary_language` | `text` | Required normalized language tag |
| `onboarding_completed_at` | `timestamptz` | Nullable until onboarding completes |
| `created_at`, `updated_at` | `timestamptz` | Required |

Do not expose email in profile queries. Users can insert/update their own allowed fields only.

### `user_languages`

Columns: `user_id uuid` FK to `profiles(id)` with cascade; `language_code text`; nullable controlled `proficiency_level text` (`beginner`, `intermediate`, `advanced`, `native`). Primary key (`user_id`, `language_code`). Include `primary_language` here when saving onboarding.

### `tags`

Columns: `id uuid` PK; `name text` required, 1–60 characters; `slug text` required and unique. Curated catalog; AI suggestions are not persisted automatically.

### `profile_tags`

Columns: `profile_id uuid` FK to `profiles(id)` with cascade; `tag_id uuid` FK to `tags(id)`. Composite primary key (`profile_id`, `tag_id`). This stores interests without implying matching is implemented.

### `intents` (Goal Cards)

| Column | Type | Constraints / purpose |
|---|---|---|
| `id` | `uuid` | Primary key, generated |
| `user_id` | `uuid` | Required FK to `profiles(id)` |
| `university_id` | `uuid` | Required FK; copied from author's profile on server |
| `title` | `text` | Required, trimmed, 1–120 characters |
| `description` | `text` | Required, trimmed, 1–2000 characters |
| `original_language` | `text` | Required normalized language tag |
| `visibility` | `text` | Check: `public` or `university` |
| `status` | `text` | Check: `open` or `closed`, defaults to `open` |
| `created_at`, `updated_at` | `timestamptz` | Required |

No `max_members` in MVP because join/capacity behavior is deferred. Server derives owner and university from session/profile; clients cannot choose them.

### `intent_tags`

Columns: `intent_id uuid` FK to `intents(id)` with cascade; `tag_id uuid` FK to `tags(id)`. Composite primary key (`intent_id`, `tag_id`). Server validation limits each Goal Card to 8 tags and each profile to 8 interests.

### `intent_translations`

| Column | Type | Constraints / purpose |
|---|---|---|
| `id` | `uuid` | Primary key, generated |
| `intent_id` | `uuid` | Required FK to `intents(id)` with cascade |
| `language_code` | `text` | Required normalized target language |
| `translated_title` | `text` | Required |
| `translated_description` | `text` | Required |
| `context_note` | `text` | Optional, only when useful |
| `provider` | `text` | Optional non-secret provider/model identifier |
| `created_at` | `timestamptz` | Required |

Unique (`intent_id`, `language_code`). Source content remains only in `intents`. Never persist malformed/unvalidated model output.

## 3. Indexes and integrity

Create indexes for `profiles(university_id)`, `user_languages(language_code)`, `profile_tags(tag_id, profile_id)`, `intents(status, created_at DESC, id DESC)`, `intents(user_id, created_at DESC)`, `intents(university_id, status, created_at DESC)`, `intents(visibility, status, created_at DESC)`, and `intent_tags(tag_id, intent_id)`. The unique translation constraint indexes (`intent_id`, `language_code`).

Profile rows are owner-readable through direct table access. Goal Card responses expose only the author's id, name, and avatar for cards the caller may read; they do not grant general access to other profile rows.

Use foreign keys/check constraints for enum-like values. Add updated-at triggers only where updates are supported. Avoid indexes duplicating primary/unique indexes.

## 4. RLS and access matrix

Enable RLS on every table; service queries must also scope themselves.

| Table | Read | Write |
|---|---|---|
| `universities` | Authenticated users read catalog | Server-only cache operation after validating public directory results |
| `profiles` | Authenticated users read only minimal fields required for visible Goal Card authors | A user inserts/updates only their own row; no other user's row |
| `user_languages` | Owner only | Owner only |
| `tags` | Authenticated users read catalog | Trusted catalog maintenance only |
| `profile_tags` | Owner only | Owner only; referenced tag must exist |
| `intents` | Authenticated users read open public cards; university cards only when profile university matches; owner may read own closed cards | Authenticated owner only; owner/university identity checked server-side |
| `intent_tags` | Only if associated Goal Card is readable | Only Goal Card owner during card write |
| `intent_translations` | Only if associated Goal Card is readable | Translation service after explicit auth/visibility checks; no arbitrary client inserts |

For university-only access, compare `intents.university_id` to the signed-in user's `profiles.university_id` inside the policy. Missing profile means deny. A client-supplied university ID is never proof of membership.

## 5. Migration and deletion policy

- Keep schema and RLS policies in versioned SQL migrations; review policy changes as security-sensitive.
- Seed catalog data idempotently and separately from user content. The core migration seeds a small initial tag catalog; the maintained university catalog must be populated through trusted administration.
- Deleting an auth user cascades their profile and authored cards/translations as configured; confirm retention policy before production.
- Restrict deleting universities/tags referenced by content; prefer disabling catalog entries.
- Test unauthorized reads/writes, cross-university reads, owner reads, and closed-card visibility with at least two users.

## 6. Deferred schema

Do not add chat rooms/messages, room memberships, Goal Card joins, reports, blocks, notifications, or matching score tables for this MVP. Each needs a separately approved data lifecycle, authorization design, and migration.