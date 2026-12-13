# CampusBridge API Contracts

**Status:** MVP baseline
**Base path:** `/api/v1`
**Content type:** `application/json; charset=utf-8`

Supabase Auth handles signup, login, OAuth configuration, session refresh, and logout through its official client/SSR SDK. Do not proxy credentials through custom endpoints. Application endpoints require a valid authenticated session unless explicitly marked otherwise. Do not accept `user_id` as caller identity.

## 1. Common behavior

- Validate route params, query params, and JSON bodies with Zod.
- Use the authenticated Supabase session and RLS for data access.
- Return only fields needed by the UI; never return secrets, tokens, profile emails, or stack traces.
- Use ISO-8601 UTC timestamps.
- Enforce these shared limits in request schemas and database constraints where applicable: `fullName` 1–80 characters, `bio` at most 300, Goal Card `title` 1–120, `description` 1–2000, `q` at most 100, at most 10 other languages, and at most 8 interests/tags per profile or Goal Card.
- Language codes use normalized lowercase BCP 47 tags. Country codes use uppercase ISO 3166-1 alpha-2 codes.
- Feed pagination uses an opaque cursor derived from (`created_at`, `id`) in stable descending order. Default page size 20; maximum 50.
- Mutations are never retried automatically by the service worker. Client retry is explicit and safe.

### Error response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request is invalid.",
    "details": []
  }
}
```

`details` is optional and contains safe field-level validation information only.

| Status | Meaning |
|---|---|
| `400` | Invalid query, path, or JSON |
| `401` | Missing/invalid session |
| `403` | Authenticated but not permitted |
| `404` | Resource not found or not visible to caller |
| `409` | State/uniqueness conflict |
| `413` | Request too large |
| `429` | Rate limit or provider quota |
| `503` | Optional dependency unavailable |
| `500` | Unexpected server failure |

## 2. `GET /api/v1/me/profile`

Returns the current user's profile and onboarding state.

**Response `200`:**

```json
{
  "profile": {
    "id": "uuid",
    "fullName": "Rafi",
    "avatarUrl": null,
    "university": { "id": "uuid", "name": "Example University", "countryCode": "ID" },
    "countryCode": "ID",
    "bio": null,
    "interfaceLanguage": "id",
    "primaryLanguage": "id",
    "otherLanguages": [],
    "interests": [],
    "onboardingCompletedAt": null
  }
}
```

An uncreated profile returns `404` with `PROFILE_NOT_FOUND`; the frontend routes to onboarding. Do not return an empty success-shaped profile.

## 3. `PUT /api/v1/me/profile`

Creates or replaces the current user's onboarding profile. The authenticated identity supplies `id`.

**Request:**

```json
{
  "fullName": "Rafi",
  "universityId": "uuid",
  "countryCode": "ID",
  "bio": "Learning languages and meeting new people.",
  "interfaceLanguage": "id",
  "primaryLanguage": "id",
  "otherLanguages": [{ "languageCode": "en", "proficiencyLevel": "intermediate" }],
  "interestTagIds": ["uuid"]
}
```

**Response `200`:** `{ "profile": { ... } }` in the GET shape. Unknown university/tag IDs are rejected. Repeated calls replace submitted fields and language/interest associations atomically.

## 4. `GET /api/v1/universities`

Authenticated university search backed by the public [Hipo university directory](https://github.com/Hipo/university-domains-list). Search results are validated and cached automatically in Supabase; the full directory is not imported.

Query: optional `q` (2–100 characters), optional `limit` (default 20, maximum 50). Without `q`, returns previously cached entries. The API requires the server-only `SUPABASE_SERVICE_ROLE_KEY` to cache search results; the key is never sent to clients. Directory failures return `503` rather than silently switching to an incomplete catalog.

**Response `200`:** `{ "items": [{ "id": "uuid", "name": "Example University", "countryCode": "ID" }] }`. Client-created universities are not supported. This directory is community-maintained and does not verify enrollment or institutional affiliation.

## 5. `GET /api/v1/tags`

Authenticated read-only catalog lookup for onboarding interests and Goal Card tags.

**Response `200`:** `{ "items": [{ "id": "uuid", "name": "Language Exchange", "slug": "language-exchange" }] }`. Clients cannot create or modify catalog tags.

## 6. `GET /api/v1/goals`

Lists visible, open Goal Cards in descending creation order.

Query: optional `cursor`, optional `limit`; optional `visibility=public|university` may narrow results but never broaden RLS access.

**Response `200`:**

```json
{
  "items": [{
    "id": "uuid",
    "title": "Study English together",
    "description": "Looking for study partners.",
    "originalLanguage": "en",
    "visibility": "public",
    "status": "open",
    "author": { "id": "uuid", "fullName": "Rafi", "avatarUrl": null },
    "university": { "id": "uuid", "name": "Example University", "countryCode": "ID" },
    "tags": [{ "id": "uuid", "name": "Language Exchange", "slug": "language-exchange" }],
    "createdAt": "2026-12-13T00:00:00Z",
    "translation": null
  }],
  "nextCursor": null
}
```

Return original content by default. Attach a stored translation only when a requested target language is agreed in the UI contract. Empty feed returns `200` with `items: []`.

## 7. `POST /api/v1/goals`

Creates an open Goal Card; requires authentication and completed profile.

**Request:**

```json
{
  "title": "Study English together",
  "description": "Looking for study partners.",
  "originalLanguage": "en",
  "visibility": "university",
  "tagIds": ["uuid"]
}
```

Server derives `userId` and `universityId` from session/profile; reject either field if supplied. Creation succeeds with original text even if translation is disabled or fails.

**Response `201`:** `{ "goal": { ... } }` using the Goal Card shape above.

## 8. `GET /api/v1/goals/{goalId}`

Returns one card only if visible to the caller. Inaccessible and nonexistent records both return `404`.

**Response `200`:** `{ "goal": { ... } }`.

## 9. `PATCH /api/v1/goals/{goalId}` (optional)

Owner-only update to title, description, original language, visibility, tags, or status=`closed`; never allow changing owner/university IDs.

Request is a partial object with at least one editable field. Response `200`: `{ "goal": { ... } }`. If editing is not implemented, omit this endpoint and expose no edit UI.

## 10. `POST /api/v1/translations` (optional P1)

Requires authentication and a Goal Card visible to caller.

**Request:**

```json
{ "goalId": "uuid", "targetLanguage": "en" }
```

Server loads source text by `goalId`, validates visibility, checks cache, and calls Gemini only on cache miss. Client cannot submit replacement source text or authorization/moderation output.

The feed requests a translation into the viewer's `primaryLanguage` (not their interface locale) when a visible Goal Card uses a different language. The original title and description remain visible; a failed translation leaves them unchanged and offers retry.

**Response `200`:**

```json
{
  "translation": {
    "goalId": "uuid",
    "languageCode": "en",
    "translatedTitle": "Study English together",
    "translatedDescription": "Looking for study partners.",
    "contextNote": null,
    "cached": false
  }
}
```

On provider failure return `503` (`TRANSLATION_UNAVAILABLE`); quota/rate limit returns `429` (`RATE_LIMITED`). UI keeps original text and offers retry. Never fabricate a translation or store malformed output.

## 11. Authorization invariants

- Feed/detail visibility is enforced by RLS; public means authenticated CampusBridge users, not anonymous internet access, unless privacy policy changes.
- University-only access requires a profile whose university matches the card.
- Owners can view their own closed cards; other users see only open cards.
- Translation access is no broader than access to the source card.
- `404` for inaccessible content must not reveal that the private record exists.

## 12. Deferred endpoints

Do not expose join, matching, chat, report/block, notification, or cultural-context endpoints until feature scope and security contracts are approved.