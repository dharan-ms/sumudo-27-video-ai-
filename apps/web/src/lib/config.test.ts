import { describe, expect, it } from "vitest";
import { config } from "./config";

describe("web config", () => {
  it("defaults API base URL for local development", () => {
    expect(config.apiBaseUrl).toBeTruthy();
    expect(config.region).toBe("ap-south-1");
  });
});
