import { Hono } from "hono";
import { cors } from "hono/cors";
import { requestIdMiddleware, type AppVariables } from "./middleware/auth.js";
import { errorHandler } from "./middleware/errors.js";
import { healthRoutes } from "./routes/health.js";
import { meRoutes } from "./routes/me.js";
import { projectRoutes } from "./routes/projects.js";
import { walletRoutes } from "./routes/wallet.js";

export function createApp() {
  const app = new Hono<{ Variables: AppVariables }>();

  app.use(
    "*",
    cors({
      origin: (origin) => origin || "*",
      allowHeaders: ["Authorization", "Content-Type", "X-Request-Id"],
      exposeHeaders: ["X-Request-Id"],
    }),
  );
  app.use("*", requestIdMiddleware);
  app.onError(errorHandler);

  app.route("/", healthRoutes);
  app.route("/", meRoutes);
  app.route("/", projectRoutes);
  app.route("/", walletRoutes);

  app.notFound((c) =>
    c.json(
      {
        error: {
          code: "NOT_FOUND",
          message: "Route not found",
          requestId: c.get("requestId"),
        },
      },
      404,
    ),
  );

  return app;
}

export type App = ReturnType<typeof createApp>;
