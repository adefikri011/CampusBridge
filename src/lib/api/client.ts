import { z } from "zod";
import {
  goalInputSchema,
  goalResponseSchema,
  goalsResponseSchema,
  type GoalInput,
} from "@/schemas/goal";
import {
  profileInputSchema,
  profileResponseSchema,
  type ProfileInput,
} from "@/schemas/profile";
import { tagRowSchema } from "@/schemas/catalog";
import {
  goalTranslationInputSchema,
  goalTranslationResponseSchema,
} from "@/schemas/translation";

const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

const tagsResponseSchema = z.object({
  items: z.array(tagRowSchema),
});

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

async function requestJson<T extends z.ZodType>(
  path: string,
  schema: T,
  init?: RequestInit,
  timeoutMs = 15_000,
): Promise<z.output<T>> {
  let response: Response;
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const signal = init?.signal
    ? AbortSignal.any([init.signal, timeoutSignal])
    : timeoutSignal;
  try {
    const headers = new Headers(init?.headers);
    if (init?.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    response = await fetch(path, {
      ...init,
      signal,
      cache: "no-store",
      headers,
    });
  } catch (error) {
    throw new ApiRequestError(
      0,
      timeoutSignal.aborted ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
      timeoutSignal.aborted
        ? "The request took too long. Please try again."
        : error instanceof Error
          ? error.message
          : "The request could not be sent.",
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    if (timeoutSignal.aborted) {
      throw new ApiRequestError(
        0,
        "REQUEST_TIMEOUT",
        "The request took too long. Please try again.",
      );
    }
    throw new ApiRequestError(
      response.status,
      "INVALID_RESPONSE",
      "The server returned an invalid response.",
    );
  }

  if (!response.ok) {
    const parsedError = apiErrorSchema.safeParse(body);
    throw new ApiRequestError(
      response.status,
      parsedError.success ? parsedError.data.error.code : "REQUEST_FAILED",
      parsedError.success
        ? parsedError.data.error.message
        : "The request could not be completed.",
    );
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    console.error("API response did not match its schema", path, parsed.error.issues);
    throw new ApiRequestError(
      response.status,
      "INVALID_RESPONSE",
      "The server returned data in an unexpected format.",
    );
  }

  return parsed.data;
}

export function getMyProfile() {
  return requestJson("/api/v1/me/profile", profileResponseSchema);
}

export function saveMyProfile(input: ProfileInput) {
  const parsed = profileInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiRequestError(
      400,
      "VALIDATION_ERROR",
      "The profile details are invalid.",
    );
  }

  return requestJson("/api/v1/me/profile", profileResponseSchema, {
    method: "PUT",
    body: JSON.stringify(parsed.data),
  });
}

export function getTags() {
  return requestJson("/api/v1/tags", tagsResponseSchema);
}

export function getGoals(options: { cursor?: string; limit?: number } = {}) {
  const params = new URLSearchParams();
  params.set("limit", String(options.limit ?? 20));
  if (options.cursor) params.set("cursor", options.cursor);
  return requestJson(`/api/v1/goals?${params.toString()}`, goalsResponseSchema);
}

export function createGoal(input: GoalInput) {
  const parsed = goalInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiRequestError(
      400,
      "VALIDATION_ERROR",
      "The Goal Card details are invalid.",
    );
  }

  return requestJson("/api/v1/goals", goalResponseSchema, {
    method: "POST",
    body: JSON.stringify(parsed.data),
  });
}

export function getGoalTranslation(
  input: { goalId: string; targetLanguage: string },
  signal?: AbortSignal,
) {
  const parsed = goalTranslationInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new ApiRequestError(
      400,
      "VALIDATION_ERROR",
      "The translation request is invalid.",
    );
  }

  return requestJson(
    "/api/v1/translations",
    goalTranslationResponseSchema,
    {
      method: "POST",
      body: JSON.stringify(parsed.data),
      signal,
    },
    30_000,
  );
}
