import { getAuthenticatedContext, databaseErrorResponse } from "@/lib/api/auth";
import { apiSuccess, parseQuery } from "@/lib/api/http";
import { tagRowSchema } from "@/schemas/catalog";
import { z } from "zod";

const emptyQuerySchema = z.object({}).strict();

export async function GET(request: Request) {
  const context = await getAuthenticatedContext();
  if (context.response) return context.response;

  const parsed = parseQuery(new URL(request.url), emptyQuerySchema);
  if (parsed.response) return parsed.response;

  const { data, error } = await context.supabase
    .from("tags")
    .select("id,name,slug")
    .order("name", { ascending: true });

  if (error) {
    return databaseErrorResponse(error, "list_tags");
  }

  const result = tagRowSchema.array().safeParse(data);
  if (!result.success) {
    console.error("Tag database response did not match its schema");
    return databaseErrorResponse({ code: "INVALID_DB_RESPONSE" }, "list_tags");
  }

  return apiSuccess({ items: result.data });
}
