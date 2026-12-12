import { describe, expect, it } from "vitest";
import { CONFIG_DEFAULTS } from "../../packages/shared/src/constants.ts";

describe("repo smoke", () => {
  it("keeps ap-south-1 as default region", () => {
    expect(CONFIG_DEFAULTS.region).toBe("ap-south-1");
  });

  it("defaults to Sumudo27Dev for local stacks", () => {
    expect(CONFIG_DEFAULTS.stackNameDev).toBe("Sumudo27Dev");
  });
});
