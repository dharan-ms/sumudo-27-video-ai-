import { describe, expect, it } from "vitest";
import { CreateProjectInputSchema, ProjectSchema, Keys } from "./index.js";

describe("CreateProjectInputSchema", () => {
  it("accepts a valid name", () => {
    const result = CreateProjectInputSchema.parse({ name: "Demo edit" });
    expect(result.name).toBe("Demo edit");
  });

  it("rejects empty names", () => {
    expect(() => CreateProjectInputSchema.parse({ name: "  " })).toThrow();
  });
});

describe("ProjectSchema", () => {
  it("parses a project with defaults", () => {
    const project = ProjectSchema.parse({
      projectId: "p1",
      ownerId: "u1",
      name: "Demo",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    expect(project.status).toBe("draft");
  });
});

describe("Keys", () => {
  it("builds owner GSI keys", () => {
    const keys = Keys.projectOwnerGsi("u1", "2026-01-01T00:00:00.000Z", "p1");
    expect(keys.gsi1pk).toBe("OWNER#u1");
    expect(keys.gsi1sk).toContain("PROJECT#");
  });
});
