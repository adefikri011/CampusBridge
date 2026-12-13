import { getAuthenticatedContext, databaseErrorResponse } from "@/lib/api/auth";
import { apiError, apiSuccess } from "@/lib/api/http";
import { listVisibleGoals, toGoal } from "@/services/goals";
import { z } from "zod";

export async function GET(
  _request: Request,
  context: { params: Promise<{ goalId: string }> },
) {
  const { goalId } = await context.params;
  const parsedId = z.string().uuid().safeParse(goalId);
  if (!parsedId.success) {
    return apiError(400, "VALIDATION_ERROR", "The Goal Card ID is invalid.");
  }

  const auth = await getAuthenticatedContext();
  if (auth.response) return auth.response;

  const result = await listVisibleGoals(auth.supabase, {
    limit: 1,
    goalId: parsedId.data,
  });

  if (result.error) {
    return databaseErrorResponse(result.error, "get_goal");
  }

  const goal = result.goals?.[0];
  if (!goal) {
    return apiError(404, "NOT_FOUND", "The Goal Card was not found.");
  }

  return apiSuccess({ goal: toGoal(goal) });
}
