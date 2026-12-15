import { describe, expect, it } from "vitest";
import { getQualifiedManifest, qualifiedManifests } from "./qualified-manifests";

describe("delegated module manifests", () => {
  it("keeps one manifest per delegated module", () => {
    expect(qualifiedManifests.map((module) => module.id)).toEqual([
      "M02",
      "M03",
      "M04",
      "M05",
      "M06",
      "M07",
      "M08",
      "M09",
      "M10",
      "M11",
      "M12",
      "M13",
      "M14",
      "M15",
      "M16",
      "M17",
      "M18",
      "M19",
      "M20",
      "M21",
      "M22",
      "M23",
      "M24",
    ]);
    expect(new Set(qualifiedManifests.map((module) => module.id)).size).toBe(23);
  });

  it.each(qualifiedManifests)("$id offers a practical plan and accessible local interaction", (item) => {
    expect(getQualifiedManifest(item.id)?.status).toBe("ready");
    expect(item.acceptance.length).toBeGreaterThanOrEqual(3);
    const { planner, sceneContract } = item;
    for (const items of [planner.ingredients, planner.materials, planner.preparation, sceneContract.semanticStates]) {
      expect(items.length).toBeGreaterThan(0);
      expect(items.every((text) => text.trim().length > 0)).toBe(true);
    }
    for (const text of [planner.duration, planner.freeAlternative, planner.economicAlternative,
      planner.atHome, planner.outdoors, planner.safety, planner.consent,
      sceneContract.primaryInteraction, sceneContract.reducedMotionFallback]) {
      expect(text.trim()).not.toBe("");
    }
  });
});
