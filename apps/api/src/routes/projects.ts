import { Hono } from "hono";
import {
  CreateProjectInputSchema,
  forbidden,
  notFound,
  validationError,
  type Project,
} from "@sumudo27/shared";
import { getStore } from "../db/studio.js";
import { requireAuth, type AppVariables } from "../middleware/auth.js";

export const projectRoutes = new Hono<{ Variables: AppVariables }>();

projectRoutes.use("*", requireAuth);

projectRoutes.get("/projects", async (c) => {
  const auth = c.get("auth");
  const projects = await getStore().listProjectsByOwner(auth.sub);
  return c.json({ items: projects });
});

projectRoutes.post("/projects", async (c) => {
  const auth = c.get("auth");
  const body = await c.req.json().catch(() => null);
  const parsed = CreateProjectInputSchema.safeParse(body);
  if (!parsed.success) {
    throw validationError("Invalid project payload", parsed.error.flatten());
  }

  const now = new Date().toISOString();
  const project: Project = {
    projectId: crypto.randomUUID(),
    ownerId: auth.sub,
    name: parsed.data.name,
    ...(parsed.data.description !== undefined
      ? { description: parsed.data.description }
      : {}),
    status: "draft",
    createdAt: now,
    updatedAt: now,
  };

  await getStore().createProject(project);
  return c.json(project, 201);
});

projectRoutes.get("/projects/:id", async (c) => {
  const auth = c.get("auth");
  const project = await getStore().getProject(c.req.param("id"));
  if (!project) throw notFound("Project not found");
  if (project.ownerId !== auth.sub) throw forbidden("Not your project");
  return c.json(project);
});
