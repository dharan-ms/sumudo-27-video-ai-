import { Hono } from "hono";
import type { UserProfile } from "@sumudo27/shared";
import { getStore } from "../db/studio.js";
import { requireAuth, type AppVariables } from "../middleware/auth.js";

export const meRoutes = new Hono<{ Variables: AppVariables }>();

meRoutes.use("*", requireAuth);

meRoutes.get("/me", async (c) => {
  const auth = c.get("auth");
  const store = getStore();
  const now = new Date().toISOString();
  const existing = await store.getUser(auth.sub);

  const profile: UserProfile = {
    userId: auth.sub,
    email: auth.email ?? existing?.email ?? `${auth.sub}@users.local`,
    ...(existing?.displayName !== undefined
      ? { displayName: existing.displayName }
      : {}),
    groups: auth.groups.filter(
      (g): g is "admin" | "staff" => g === "admin" || g === "staff",
    ),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  await store.upsertUser(profile);
  return c.json(profile);
});
