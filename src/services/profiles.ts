import type { SupabaseClient } from "@supabase/supabase-js";
import { profileRowSchema } from "@/schemas/profile";

type ServiceError = { code?: string; message?: string };

export async function getProfile(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id,full_name,avatar_url,university:universities(id,name,country_code),country_code,bio,interface_language,primary_language,onboarding_completed_at,user_languages(language_code,proficiency_level),profile_tags(tag:tags(id,name,slug))",
    )
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    return { profile: null, error };
  }

  if (data === null) {
    return { profile: null, error: null };
  }

  const result = profileRowSchema.safeParse(data);
  if (!result.success) {
    console.error("Profile database response did not match its schema");
    return { profile: null, error: { code: "INVALID_DB_RESPONSE" } satisfies ServiceError };
  }

  const row = result.data;
  if (!row.university) {
    console.error("Profile has no related university");
    return { profile: null, error: { code: "INVALID_DB_RESPONSE" } satisfies ServiceError };
  }

  return {
    profile: {
      id: row.id,
      fullName: row.full_name,
      avatarUrl: row.avatar_url,
      university: {
        id: row.university.id,
        name: row.university.name,
        countryCode: row.university.country_code,
      },
      countryCode: row.country_code,
      bio: row.bio,
      interfaceLanguage: row.interface_language,
      primaryLanguage: row.primary_language,
      otherLanguages: row.user_languages
        .filter((language) => language.language_code !== row.primary_language)
        .map((language) => ({
          languageCode: language.language_code,
          proficiencyLevel: language.proficiency_level,
        })),
      interests: row.profile_tags.flatMap((item) => (item.tag ? [item.tag] : [])),
      onboardingCompletedAt: row.onboarding_completed_at,
    },
    error: null,
  };
}
