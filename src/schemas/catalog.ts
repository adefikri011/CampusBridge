import { z } from "zod";

export const catalogQuerySchema = z
  .object({
    q: z.string().trim().min(2).max(100).optional(),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();

export const universityRowSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  country_code: z.string().regex(/^[A-Z]{2}$/),
});

export const tagRowSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
});

export type CatalogTag = z.infer<typeof tagRowSchema>;
