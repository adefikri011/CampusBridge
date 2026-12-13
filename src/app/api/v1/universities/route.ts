import { getAuthenticatedContext, databaseErrorResponse } from "@/lib/api/auth";
import { apiError, apiSuccess, parseQuery } from "@/lib/api/http";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { catalogQuerySchema, universityRowSchema } from "@/schemas/catalog";
import { searchPublicUniversities } from "@/services/universities";

export async function GET(request: Request) {
  const context = await getAuthenticatedContext();
  if (context.response) return context.response;

  const parsed = parseQuery(new URL(request.url), catalogQuerySchema);
  if (parsed.response) return parsed.response;

  if (parsed.data.q) {
    const directory = await searchPublicUniversities(
      parsed.data.q,
      parsed.data.limit,
    );
    if (directory.error !== null) {
      if (directory.error === "invalid_data") {
        return apiError(
          503,
          "UNIVERSITY_CATALOG_INVALID",
          "The public university directory returned invalid data.",
        );
      }

      return apiError(
        503,
        "UNIVERSITY_CATALOG_UNAVAILABLE",
        "The public university directory is temporarily unavailable.",
      );
    }

    const adminClient = createSupabaseAdminClient();
    if (!adminClient) {
      return apiError(
        503,
        "UNIVERSITY_CACHE_NOT_CONFIGURED",
        "University search requires server-side catalog configuration.",
      );
    }

    const { data, error } = await adminClient
      .from("universities")
      .upsert(directory.universities, { onConflict: "id" })
      .select("id,name,country_code");

    if (error) {
      return databaseErrorResponse(error, "cache_public_universities");
    }

    const result = universityRowSchema.array().safeParse(data);
    if (!result.success) {
      console.error("Cached university response did not match its schema");
      return databaseErrorResponse({ code: "INVALID_DB_RESPONSE" }, "cache_public_universities");
    }

    return apiSuccess({
      items: result.data.map((university) => ({
        id: university.id,
        name: university.name,
        countryCode: university.country_code,
      })),
    });
  }

  let query = context.supabase
    .from("universities")
    .select("id,name,country_code")
    .order("name", { ascending: true })
    .limit(parsed.data.limit);

  if (parsed.data.q) {
    query = query.ilike("name", `%${parsed.data.q}%`);
  }

  const { data, error } = await query;
  if (error) {
    return databaseErrorResponse(error, "list_universities");
  }

  const result = universityRowSchema.array().safeParse(data);
  if (!result.success) {
    console.error("University database response did not match its schema");
    return databaseErrorResponse({ code: "INVALID_DB_RESPONSE" }, "list_universities");
  }

  return apiSuccess({
    items: result.data.map((university) => ({
      id: university.id,
      name: university.name,
      countryCode: university.country_code,
    })),
  });
}
