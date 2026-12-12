import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.js";
import { mintTestToken } from "./auth/jwt.js";
import { resetEnvCache } from "./env.js";
import { createMemoryStore, resetStore, setStore } from "./db/studio.js";

describe("Sumudo27 API S1", () => {
  beforeEach(() => {
    process.env.AUTH_TEST_MODE = "true";
    process.env.STUDIO_TABLE_NAME = "sumudo27-studio-local";
    resetEnvCache();
    resetStore();
    setStore(createMemoryStore());
  });

  it("GET /health is public", async () => {
    const app = createApp();
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; slice: string };
    expect(body.status).toBe("ok");
    expect(body.slice).toBe("S1");
  });

  it("rejects unauthenticated /projects", async () => {
    const app = createApp();
    const res = await app.request("/projects");
    expect(res.status).toBe(401);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe("UNAUTHORIZED");
  });

  it("creates and lists projects for the owner", async () => {
    const app = createApp();
    const token = mintTestToken({
      sub: "user-a",
      email: "a@example.com",
    });

    const created = await app.request("/projects", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: "Launch cut" }),
    });
    expect(created.status).toBe(201);
    const project = (await created.json()) as { ownerId: string };
    expect(project.ownerId).toBe("user-a");

    const listed = await app.request("/projects", {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(listed.status).toBe(200);
    const list = (await listed.json()) as { items: unknown[] };
    expect(list.items).toHaveLength(1);
  });

  it("denies cross-user project access", async () => {
    const app = createApp();
    const ownerToken = mintTestToken({ sub: "owner-1", email: "o@example.com" });
    const otherToken = mintTestToken({ sub: "other-1", email: "x@example.com" });

    const created = await app.request("/projects", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ownerToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: "Private" }),
    });
    const project = (await created.json()) as { projectId: string };

    const denied = await app.request(`/projects/${project.projectId}`, {
      headers: { Authorization: `Bearer ${otherToken}` },
    });
    expect(denied.status).toBe(403);
  });

  it("returns zero wallet balance stub", async () => {
    const app = createApp();
    const token = mintTestToken({ sub: "user-w", email: "w@example.com" });
    const res = await app.request("/wallet", {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    const wallet = (await res.json()) as { available: number; held: number };
    expect(wallet.available).toBe(0);
    expect(wallet.held).toBe(0);
  });
});
