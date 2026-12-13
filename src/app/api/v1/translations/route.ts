import {
  databaseErrorResponse,
  getAuthenticatedContext,
} from "@/lib/api/auth";
import { apiError, apiSuccess, parseJsonBody } from "@/lib/api/http";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  goalTranslationInputSchema,
  goalTranslationRowSchema,
} from "@/schemas/translation";
import { listVisibleGoals } from "@/services/goals";
import { translateGoalText } from "@/services/translation";

export async function POST(request: Request) {
  const context = await getAuthenticatedContext();
  if (context.response) return context.response;

  const parsed = await parseJsonBody(request, goalTranslationInputSchema);
  if (parsed.response) return parsed.response;

  const { goalId, targetLanguage } = parsed.data;
  const visibleGoalResult = await listVisibleGoals(context.supabase, {
    limit: 1,
    goalId,
  });

  if (visibleGoalResult.error) {
    return databaseErrorResponse(visibleGoalResult.error, "get_goal_for_translation");
  }

  const goal = visibleGoalResult.goals?.[0];
  if (!goal) {
    return apiError(404, "NOT_FOUND", "The Goal Card was not found.");
  }

  const { data: cachedData, error: cacheError } = await context.supabase
    .from("intent_translations")
    .select(
      "intent_id, language_code, translated_title, translated_description, context_note, provider",
    )
    .eq("intent_id", goal.id)
    .eq("language_code", targetLanguage)
    .maybeSingle();

  if (cacheError) {
    return databaseErrorResponse(cacheError, "get_goal_translation");
  }

  if (cachedData) {
    const cached = goalTranslationRowSchema.safeParse(cachedData);
    if (!cached.success) {
      console.error("Stored Goal Card translation did not match its schema");
      return apiError(
        500,
        "INTERNAL_ERROR",
        "The saved translation could not be loaded.",
      );
    }

    return apiSuccess({
      translation: {
        goalId: cached.data.intent_id,
        languageCode: cached.data.language_code,
        translatedTitle: cached.data.translated_title,
        translatedDescription: cached.data.translated_description,
        contextNote: cached.data.context_note,
        cached: true,
      },
    });
  }

  if (targetLanguage === goal.original_language) {
    return apiSuccess({
      translation: {
        goalId: goal.id,
        languageCode: targetLanguage,
        translatedTitle: goal.title,
        translatedDescription: goal.description,
        contextNote: null,
        cached: false,
      },
    });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return apiError(
      503,
      "TRANSLATION_UNAVAILABLE",
      "Translation storage is not configured.",
    );
  }

  const generated = await translateGoalText({
    title: goal.title,
    description: goal.description,
    sourceLanguage: goal.original_language,
    targetLanguage,
  });

  if ("error" in generated) {
    if (generated.error === "RATE_LIMITED") {
      return apiError(
        429,
        "RATE_LIMITED",
        "Translation is temporarily rate limited. Please try again later.",
      );
    }

    return apiError(
      503,
      "TRANSLATION_UNAVAILABLE",
      "Translation is temporarily unavailable. The original text is unchanged.",
    );
  }

  const { data: savedData, error: saveError } = await admin
    .from("intent_translations")
    .upsert(
      {
        intent_id: goal.id,
        language_code: targetLanguage,
        translated_title: generated.translation.title,
        translated_description: generated.translation.description,
        context_note: null,
        provider: `gemini/${generated.model}`,
      },
      { onConflict: "intent_id,language_code" },
    )
    .select(
      "intent_id, language_code, translated_title, translated_description, context_note, provider",
    )
    .single();

  if (saveError) {
    return databaseErrorResponse(saveError, "save_goal_translation");
  }

  const saved = goalTranslationRowSchema.safeParse(savedData);
  if (!saved.success) {
    console.error("Saved Goal Card translation did not match its schema");
    return apiError(
      500,
      "INTERNAL_ERROR",
      "The translated Goal Card could not be loaded.",
    );
  }

  return apiSuccess({
    translation: {
      goalId: saved.data.intent_id,
      languageCode: saved.data.language_code,
      translatedTitle: saved.data.translated_title,
      translatedDescription: saved.data.translated_description,
      contextNote: saved.data.context_note,
      cached: false,
    },
  });
}
