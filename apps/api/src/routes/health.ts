import { Hono } from "hono";
import type { AppVariables } from "../middleware/auth.js";

export const healthRoutes = new Hono<{ Variables: AppVariables }>();

healthRoutes.get("/health", (c) =>
  c.json({
    status: "ok" as const,
    service: "sumudo27-api" as const,
    slice: "S1" as const,
    timestamp: new Date().toISOString(),
  }),
);
