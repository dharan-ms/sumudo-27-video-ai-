import type { ErrorHandler } from "hono";
import { AppError } from "@sumudo27/shared";
import type { AppVariables } from "./auth.js";

export const errorHandler: ErrorHandler<{ Variables: AppVariables }> = (
  err,
  c,
) => {
  const requestId = c.get("requestId") ?? "unknown";

  if (err instanceof AppError) {
    return c.json(
      {
        error: {
          code: err.code,
          message: err.message,
          requestId,
        },
      },
      err.status as 400 | 401 | 403 | 404 | 409 | 422,
    );
  }

  console.error(JSON.stringify({ level: "error", requestId, message: err.message }));
  return c.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "Internal server error",
        requestId,
      },
    },
    500,
  );
};
