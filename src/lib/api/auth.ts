import type { SupabaseClient } from "@supabase/supabase-js";
import { apiError } from "@/lib/api/http";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getAuthenticatedContext(): Promise<
  | { supabase: SupabaseClient; userId: string; response?: never }
  | { supabase?: never; userId?: never; response: Response }
> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      response: apiError(
        503,
        "SERVICE_UNAVAILABLE",
        "The service is not configured.",
      ),
    };
  }

  const { data, error } = await supabase.auth.getUser();
  if (error) {
    if (error.name === "AuthSessionMissingError" || error.status === 401) {
      return {
        response: apiError(401, "UNAUTHENTICATED", "A valid session is required."),
      };
    }

    console.error("Supabase session validation failed", { status: error.status });
    return {
      response: apiError(
        503,
        "SERVICE_UNAVAILABLE",
        "Authentication is temporarily unavailable.",
      ),
    };
  }

  if (!data.user) {
    return {
      response: apiError(401, "UNAUTHENTICATED", "A valid session is required."),
    };
  }

  return { supabase, userId: data.user.id };
}

export function databaseErrorResponse(
  error: { code?: string; message?: string },
  operation: string,
): Response {
  if (error.code === "23503") {
    return apiError(400, "INVALID_REFERENCE", "One or more selected items are invalid.");
  }

  if (error.code === "23505") {
    return apiError(409, "CONFLICT", "The requested change conflicts with existing data.");
  }

  if (error.code === "23514" || error.code === "22023") {
    return apiError(400, "VALIDATION_ERROR", "The request is invalid.");
  }

  if (error.code === "42501") {
    return apiError(403, "FORBIDDEN", "You are not allowed to perform this operation.");
  }

  if (error.code === "P0001" && error.message === "PROFILE_REQUIRED") {
    return apiError(409, "PROFILE_REQUIRED", "Complete your profile before creating a Goal Card.");
  }

  console.error("Supabase database operation failed", {
    operation,
    code: error.code,
  });
  return apiError(500, "INTERNAL_ERROR", "An unexpected server error occurred.");
}
