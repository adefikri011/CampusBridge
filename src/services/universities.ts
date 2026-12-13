import { createHash } from "node:crypto";
import { z } from "zod";

const universitySourceUrl =
  "https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json";
const maxDatasetBytes = 5_000_000;

const sourceUniversitySchema = z.object({
  name: z.string().trim().min(1).max(160),
  country: z.string().trim().min(1).max(100),
  alpha_two_code: z.string().regex(/^[A-Za-z]{2}$/),
  domains: z.array(z.string().trim().min(1).max(253)).default([]),
  web_pages: z.array(z.string().trim().max(2048)).default([]),
});

type CachedUniversity = {
  id: string;
  name: string;
  country_code: string;
  website_url: string | null;
};

function stableUniversityId(countryCode: string, name: string, domains: string[]) {
  const domain = domains.map((value) => value.toLowerCase()).sort()[0];
  const identity = domain
    ? `${countryCode}:${domain}`
    : `${countryCode}:${name.normalize("NFKC").trim().toLowerCase()}`;
  const bytes = createHash("sha256")
    .update(`hipo-university:${identity}`)
    .digest()
    .subarray(0, 16);

  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function normalizeForSearch(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();
}

function safeWebsiteUrl(values: string[]) {
  for (const value of values) {
    try {
      const url = new URL(value);
      if (url.protocol === "https:" || url.protocol === "http:") {
        return url.toString();
      }
    } catch {
      continue;
    }
  }
  return null;
}

export async function searchPublicUniversities(
  query: string,
  limit: number,
): Promise<
  | { universities: CachedUniversity[]; error: null }
  | { universities: null; error: "unavailable" | "invalid_data" }
> {
  let response: Response;
  try {
    response = await fetch(universitySourceUrl, {
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    console.error("Public university directory request failed", {
      error: error instanceof Error ? error.name : "UnknownError",
    });
    return { universities: null, error: "unavailable" };
  }

  if (!response.ok) {
    console.error("Public university directory returned an error", {
      status: response.status,
    });
    return { universities: null, error: "unavailable" };
  }

  const contentLength = Number(response.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxDatasetBytes) {
    console.error("Public university directory response exceeded the size limit");
    return { universities: null, error: "invalid_data" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    console.error("Public university directory returned invalid JSON");
    return { universities: null, error: "invalid_data" };
  }

  if (!Array.isArray(payload) || payload.length === 0) {
    console.error("Public university directory returned an unexpected data shape");
    return { universities: null, error: "invalid_data" };
  }

  const queryText = normalizeForSearch(query);
  const universities = payload.flatMap((item): CachedUniversity[] => {
    const parsed = sourceUniversitySchema.safeParse(item);
    if (!parsed.success) return [];

    const university = parsed.data;
    if (!normalizeForSearch(university.name).includes(queryText)) return [];

    return [{
      id: stableUniversityId(
        university.alpha_two_code.toUpperCase(),
        university.name,
        university.domains,
      ),
      name: university.name,
      country_code: university.alpha_two_code.toUpperCase(),
      website_url: safeWebsiteUrl(university.web_pages),
    }];
  });

  const uniqueUniversities = [
    ...new Map(universities.map((university) => [university.id, university])).values(),
  ].slice(0, limit);

  return { universities: uniqueUniversities, error: null };
}
