import { z } from "zod";
import { languageCodeSchema } from "@/schemas/profile";

export const goalInputSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(2000),
    originalLanguage: languageCodeSchema,
    visibility: z.enum(["public", "university"]),
    tagIds: z.array(z.string().uuid()).max(8).default([]),
  })
  .strict()
  .superRefine((input, context) => {
    if (new Set(input.tagIds).size !== input.tagIds.length) {
      context.addIssue({
        code: "custom",
        path: ["tagIds"],
        message: "Tags must be unique.",
      });
    }
  });

export const goalsQuerySchema = z
  .object({
    cursor: z.string().min(1).max(128).optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    visibility: z.enum(["public", "university"]).optional(),
  })
  .strict();

export const goalRowSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  original_language: languageCodeSchema,
  visibility: z.enum(["public", "university"]),
  status: z.enum(["open", "closed"]),
  author_id: z.string().uuid(),
  author_full_name: z.string(),
  author_avatar_url: z.string().nullable(),
  university_id: z.string().uuid(),
  university_name: z.string(),
  university_country_code: z.string().regex(/^[A-Z]{2}$/),
  tags: z.array(
    z.object({
      id: z.string().uuid(),
      name: z.string(),
      slug: z.string(),
    }),
  ),
  created_at: z.string(),
});

export const goalSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  originalLanguage: languageCodeSchema,
  visibility: z.enum(["public", "university"]),
  status: z.enum(["open", "closed"]),
  author: z.object({
    id: z.string().uuid(),
    fullName: z.string(),
    avatarUrl: z.string().nullable(),
  }),
  university: z.object({
    id: z.string().uuid(),
    name: z.string(),
    countryCode: z.string().regex(/^[A-Z]{2}$/),
  }),
  tags: z.array(
    z.object({
      id: z.string().uuid(),
      name: z.string(),
      slug: z.string(),
    }),
  ),
  createdAt: z.string(),
  translation: z.null(),
});

export const goalsResponseSchema = z.object({
  items: z.array(goalSchema),
  nextCursor: z.string().nullable(),
});

export const goalResponseSchema = z.object({
  goal: goalSchema,
});

export const goalCursorSchema = z.object({
  createdAt: z.string().datetime({ offset: true }),
  id: z.string().uuid(),
});

export type GoalInput = z.infer<typeof goalInputSchema>;
export type Goal = z.infer<typeof goalSchema>;
export type GoalRow = z.infer<typeof goalRowSchema>;
