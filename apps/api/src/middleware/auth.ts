import { createMiddleware } from "hono/factory";
import { unauthorized } from "@sumudo27/shared";
import { verifyAccessToken, type AuthClaims } from "../auth/jwt.js";

export type AppVariables = {
  requestId: string;
  auth: AuthClaims;
};

export const requestIdMiddleware = createMiddleware<{
  Variables: AppVariables;
}>(async (c, next) => {
  const incoming = c.req.header("x-request-id");
  const requestId = incoming && incoming.length > 0 ? incoming : crypto.randomUUID();
  c.set("requestId", requestId);
  c.header("x-request-id", requestId);
  await next();
});

export const requireAuth = createMiddleware<{
  Variables: AppVariables;
}>(async (c, next) => {
  const header = c.req.header("authorization");
  if (!header?.startsWith("Bearer ")) {
    throw unauthorized("Missing bearer token");
  }
  const token = header.slice("Bearer ".length).trim();
  if (!token) throw unauthorized("Missing bearer token");

  // Also honor API Gateway JWT authorizer context when present (defense in depth).
  const claims = await verifyAccessToken(token);
  c.set("auth", claims);
  await next();
});
