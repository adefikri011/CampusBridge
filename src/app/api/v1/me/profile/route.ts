import { getAuthenticatedContext, databaseErrorResponse } from "@/lib/api/auth";
import { apiError, apiSuccess, parseJsonBody } from "@/lib/api/http";
import { profileInputSchema } from "@/schemas/profile";
import { getProfile } from "@/services/profiles";

export async function GET() {
  const context = await getAuthenticatedContext();
  if (context.response) return context.response;

  const result = await getProfile(context.supabase, context.userId);
  if (result.error) {
    return databaseErrorResponse(result.error, "get_my_profile");
  }

  if (!result.profile) {
    return apiError(404, "PROFILE_NOT_FOUND", "Complete onboarding to create your profile.");
  }

  return apiSuccess({ profile: result.profile });
}

export async function PUT(request: Request) {
  const context = await getAuthenticatedContext();
  if (context.response) return context.response;

  const parsed = await parseJsonBody(request, profileInputSchema);
  if (parsed.response) return parsed.response;

  const { data: input } = parsed;
  const { error } = await context.supabase.rpc("save_my_profile", {
    p_full_name: input.fullName,
    p_university_id: input.universityId,
    p_country_code: input.countryCode,
    p_bio: input.bio?.trim() || null,
    p_interface_language: input.interfaceLanguage,
    p_primary_language: input.primaryLanguage,
    p_other_languages: input.otherLanguages.map((language) => ({
      language_code: language.languageCode,
      proficiency_level: language.proficiencyLevel,
    })),
    p_interest_tag_ids: input.interestTagIds,
  });

  if (error) {
    return databaseErrorResponse(error, "save_my_profile");
  }

  const result = await getProfile(context.supabase, context.userId);
  if (result.error) {
    return databaseErrorResponse(result.error, "get_my_profile_after_save");
  }

  if (!result.profile) {
    return apiError(500, "INTERNAL_ERROR", "The profile could not be loaded after saving.");
  }

  return apiSuccess({ profile: result.profile });
}
