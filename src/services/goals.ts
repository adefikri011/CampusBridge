import type { SupabaseClient } from "@supabase/supabase-js";
import {
  goalCursorSchema,
  goalRowSchema,
  type GoalRow,
} from "@/schemas/goal";

type ServiceError = { code?: string; message?: string };

export type GoalCursor = {
  createdAt: string;
  id: string;
};

export function encodeGoalCursor(cursor: GoalCursor): string {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

export function decodeGoalCursor(value: string): GoalCursor | null {
  try {
    const json = Buffer.from(value, "base64url").toString("utf8");
    const parsed: unknown = JSON.parse(json);
    const result = goalCursorSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function toGoal(row: GoalRow) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    originalLanguage: row.original_language,
    visibility: row.visibility,
    status: row.status,
    author: {
      id: row.author_id,
      fullName: row.author_full_name,
      avatarUrl: row.author_avatar_url,
    },
    university: {
      id: row.university_id,
      name: row.university_name,
      countryCode: row.university_country_code,
    },
    tags: row.tags,
    createdAt: row.created_at,
    translation: null,
  };
}

export async function listVisibleGoals(
  supabase: SupabaseClient,
  options: {
    limit: number;
    visibility?: "public" | "university";
    cursor?: GoalCursor;
    goalId?: string;
  },
): Promise<{ goals: GoalRow[] | null; error: ServiceError | null }> {
  const { data, error } = await supabase.rpc("list_visible_goals", {
    p_limit: options.limit,
    p_visibility: options.visibility ?? null,
    p_before: options.cursor?.createdAt ?? null,
    p_before_id: options.cursor?.id ?? null,
    p_goal_id: options.goalId ?? null,
  });

  if (error) {
    return { goals: null, error };
  }

  const result = goalRowSchema.array().safeParse(data);
  if (!result.success) {
    console.error("Goal database response did not match its schema");
    return { goals: null, error: { code: "INVALID_DB_RESPONSE" } };
  }

  return { goals: result.data, error: null };
}
