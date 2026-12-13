import { z } from "zod";

const noStoreHeaders = {
  "Cache-Control": "private, no-store",
};
const maxJsonBodyBytes = 16_384;

export function apiSuccess<T>(body: T, status = 200): Response {
  return Response.json(body, { status, headers: noStoreHeaders });
}

export function apiError(
  status: number,
  code: string,
  message: string,
  details?: { field: string; message: string }[],
): Response {
  return Response.json(
    {
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status, headers: noStoreHeaders },
  );
}

export async function parseJsonBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<{ data: z.output<T>; response?: never } | { data?: never; response: Response }> {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxJsonBodyBytes) {
    return {
      response: apiError(413, "REQUEST_TOO_LARGE", "The request body is too large."),
    };
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return {
      response: apiError(400, "INVALID_JSON", "The request body must be valid JSON."),
    };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      totalBytes += value.byteLength;
      if (totalBytes > maxJsonBodyBytes) {
        return {
          response: apiError(413, "REQUEST_TOO_LARGE", "The request body is too large."),
        };
      }

      chunks.push(value);
    }
  } catch {
    return {
      response: apiError(400, "INVALID_JSON", "The request body could not be read."),
    };
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let input: unknown;
  try {
    input = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return {
      response: apiError(400, "INVALID_JSON", "The request body must be valid JSON."),
    };
  }

  const result = schema.safeParse(input);
  if (!result.success) {
    return {
      response: apiError(
        400,
        "VALIDATION_ERROR",
        "The request is invalid.",
        result.error.issues.map((issue) => ({
          field: issue.path.map(String).join(".") || "request",
          message: issue.message,
        })),
      ),
    };
  }

  return { data: result.data };
}

export function parseQuery<T extends z.ZodType>(
  url: URL,
  schema: T,
): { data: z.output<T>; response?: never } | { data?: never; response: Response } {
  const queryEntries = [...url.searchParams.entries()];
  if (new Set(queryEntries.map(([key]) => key)).size !== queryEntries.length) {
    return {
      response: apiError(400, "VALIDATION_ERROR", "Query parameters must not be repeated."),
    };
  }

  const query = Object.fromEntries(queryEntries);
  const result = schema.safeParse(query);

  if (!result.success) {
    return {
      response: apiError(
        400,
        "VALIDATION_ERROR",
        "The query is invalid.",
        result.error.issues.map((issue) => ({
          field: issue.path.map(String).join(".") || "query",
          message: issue.message,
        })),
      ),
    };
  }

  return { data: result.data };
}
