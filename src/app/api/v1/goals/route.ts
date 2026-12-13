import { getAuthenticatedContext, databaseErrorResponse } from "@/lib/api/auth";
import { apiError, apiSuccess, parseJsonBody, parseQuery } from "@/lib/api/http";
import {
  goalInputSchema,
  goalsQuerySchema,
} from "@/schemas/goal";
import {
  decodeGoalCursor,
  encodeGoalCursor,
  listVisibleGoals,
  toGoal,
  type GoalCursor,
} from "@/services/goals";
import { z } from "zod";

export async function GET(request: Request) {
  const context = await getAuthenticatedContext();
  if (context.response) return context.response;

  const parsed = parseQuery(new URL(request.url), goalsQuerySchema);
  if (parsed.response) return parsed.response;

  let cursor: GoalCursor | undefined;
  if (parsed.data.cursor) {
    const decodedCursor = decodeGoalCursor(parsed.data.cursor);
    if (!decodedCursor) {
      return apiError(400, "VALIDATION_ERROR", "The cursor is invalid.");
    }
    cursor = decodedCursor;
  }

  const result = await listVisibleGoals(context.supabase, {
    limit: parsed.data.limit + 1,
    visibility: parsed.data.visibility,
    cursor,
  });

  if (result.error) {
    return databaseErrorResponse(result.error, "list_goals");
  }

  const goals = result.goals ?? [];
  const hasMore = goals.length > parsed.data.limit;
  const page = goals.slice(0, parsed.data.limit);
  const lastGoal = page.at(-1);
  const nextCursor =
    hasMore && lastGoal
      ? encodeGoalCursor({ createdAt: lastGoal.created_at, id: lastGoal.id })
      : null;

  return apiSuccess({
    items: page.map(toGoal),
    nextCursor,
  });
}

export async function POST(request: Request) {
  const context = await getAuthenticatedContext();
  if (context.response) return context.response;

  const parsed = await parseJsonBody(request, goalInputSchema);
  if (parsed.response) return parsed.response;

  const { data: input } = parsed;
  const { data, error } = await context.supabase.rpc("create_my_goal", {
    p_title: input.title,
    p_description: input.description,
    p_original_language: input.originalLanguage,
    p_visibility: input.visibility,
    p_tag_ids: input.tagIds,
  });

  if (error) {
    return databaseErrorResponse(error, "create_my_goal");
  }

  const idResult = z.string().uuid().safeParse(data);
  if (!idResult.success) {
    return apiError(500, "INTERNAL_ERROR", "The Goal Card could not be loaded after creation.");
  }

  const result = await listVisibleGoals(context.supabase, {
    limit: 1,
    goalId: idResult.data,
  });

  if (result.error) {
    return databaseErrorResponse(result.error, "get_created_goal");
  }

  const goal = result.goals?.[0];
  if (!goal) {
    return apiError(500, "INTERNAL_ERROR", "The Goal Card could not be loaded after creation.");
  }

  return apiSuccess({ goal: toGoal(goal) }, 201);
}
