import { z } from "zod";
import { tagRowSchema } from "@/schemas/catalog";

export const languageCodeSchema = z
  .string()
  .max(35)
  .regex(/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/);

export const countryCodeSchema = z.string().regex(/^[A-Z]{2}$/);

export const profileInputSchema = z
  .object({
    fullName: z.string().trim().min(1).max(80),
    universityId: z.string().uuid(),
    countryCode: countryCodeSchema,
    bio: z.string().trim().max(300).nullable().optional(),
    interfaceLanguage: z.enum(["id", "en"]),
    primaryLanguage: languageCodeSchema,
    otherLanguages: z
      .array(
        z
          .object({
            languageCode: languageCodeSchema,
            proficiencyLevel: z.enum([
              "beginner",
              "intermediate",
              "advanced",
              "native",
            ]),
          })
          .strict(),
      )
      .max(10),
    interestTagIds: z.array(z.string().uuid()).max(8),
  })
  .strict()
  .superRefine((input, context) => {
    const languages = new Set<string>();
    input.otherLanguages.forEach((language, index) => {
      if (language.languageCode === input.primaryLanguage) {
        context.addIssue({
          code: "custom",
          path: ["otherLanguages", index, "languageCode"],
          message: "Other languages must not repeat the primary language.",
        });
      }
      if (languages.has(language.languageCode)) {
        context.addIssue({
          code: "custom",
          path: ["otherLanguages", index, "languageCode"],
          message: "Languages must be unique.",
        });
      }
      languages.add(language.languageCode);
    });

    if (new Set(input.interestTagIds).size !== input.interestTagIds.length) {
      context.addIssue({
        code: "custom",
        path: ["interestTagIds"],
        message: "Interests must be unique.",
      });
    }
  });

export const profileResponseSchema = z.object({
  profile: z.object({
    id: z.string().uuid(),
    fullName: z.string(),
    avatarUrl: z.string().nullable(),
    university: z.object({
      id: z.string().uuid(),
      name: z.string(),
      countryCode: countryCodeSchema,
    }),
    countryCode: countryCodeSchema,
    bio: z.string().nullable(),
    interfaceLanguage: z.enum(["id", "en"]),
    primaryLanguage: languageCodeSchema,
    otherLanguages: z.array(
      z.object({
        languageCode: languageCodeSchema,
        proficiencyLevel: z
          .enum(["beginner", "intermediate", "advanced", "native"])
          .nullable(),
      }),
    ),
    interests: z.array(tagRowSchema),
    onboardingCompletedAt: z.string().nullable(),
  }),
});

export const profileRowSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string(),
  avatar_url: z.string().nullable(),
  university: z
    .object({
      id: z.string().uuid(),
      name: z.string(),
      country_code: countryCodeSchema,
    })
    .nullable(),
  country_code: countryCodeSchema,
  bio: z.string().nullable(),
  interface_language: z.enum(["id", "en"]),
  primary_language: languageCodeSchema,
  onboarding_completed_at: z.string().nullable(),
  user_languages: z.array(
    z.object({
      language_code: languageCodeSchema,
      proficiency_level: z
        .enum(["beginner", "intermediate", "advanced", "native"])
        .nullable(),
    }),
  ),
  profile_tags: z.array(
    z.object({
      tag: z
        .object({
          id: z.string().uuid(),
          name: z.string(),
          slug: z.string(),
        })
        .nullable(),
    }),
  ),
});

export type ProfileInput = z.infer<typeof profileInputSchema>;
export type Profile = z.infer<typeof profileResponseSchema>["profile"];
