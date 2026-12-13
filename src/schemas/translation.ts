import { z } from "zod";
import { languageCodeSchema } from "@/schemas/profile";

export const goalTranslationInputSchema = z
  .object({
    goalId: z.string().uuid(),
    targetLanguage: languageCodeSchema,
  })
  .strict();

export const goalTranslationTextSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(2000),
  })
  .strict();

export const goalTranslationRowSchema = z.object({
  intent_id: z.string().uuid(),
  language_code: languageCodeSchema,
  translated_title: z.string().trim().min(1).max(120),
  translated_description: z.string().trim().min(1).max(2000),
  context_note: z.string().nullable(),
  provider: z.string().nullable(),
});

export const goalTranslationResponseSchema = z.object({
  translation: z.object({
    goalId: z.string().uuid(),
    languageCode: languageCodeSchema,
    translatedTitle: z.string().trim().min(1).max(120),
    translatedDescription: z.string().trim().min(1).max(2000),
    contextNote: z.string().nullable(),
    cached: z.boolean(),
  }),
});

export type GoalTranslationInput = z.infer<typeof goalTranslationInputSchema>;
