import { describe, expect, it } from "vitest";
import { experienceRegistry, getExperience, ExperienceManifestSchema } from "./experiences";

describe("experience registry", () => {
  it("lists all 24 local experiences in order without shipping the full planners", () => {
    expect(experienceRegistry.map((item) => item.id)).toEqual(
      Array.from({ length: 24 }, (_, i) => `M${String(i + 1).padStart(2, "0")}`),
    );
    for (const item of experienceRegistry) {
      expect(item.status).toBe("ready");
      expect(item.copy.hint).not.toMatch(/próximamente/i);
      expect(item).not.toHaveProperty("planner");
    }
  });

  it("keeps each manifest valid", () => {
    expect(() => ExperienceManifestSchema.array().parse(experienceRegistry)).not.toThrow();
    expect(getExperience("M01")?.redemptionUnits).toBe(2);
  });
});
