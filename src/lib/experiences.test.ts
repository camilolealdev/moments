import { describe, expect, it } from "vitest";
import { experienceRegistry, getExperience, ExperienceManifestSchema } from "./experiences";

describe("experience registry", () => {
  it("contains 24 stable IDs and one ready MVP", () => {
    expect(experienceRegistry).toHaveLength(24);
    expect(new Set(experienceRegistry.map((item) => item.id)).size).toBe(24);
    expect(experienceRegistry.filter((item) => item.status === "ready").map((item) => item.id)).toEqual(["M01"]);
  });

  it("keeps each manifest valid", () => {
    expect(() => ExperienceManifestSchema.array().parse(experienceRegistry)).not.toThrow();
    expect(getExperience("M01")?.redemptionUnits).toBe(2);
  });
});
