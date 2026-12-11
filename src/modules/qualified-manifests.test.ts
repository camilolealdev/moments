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

  it("resolves a module without exposing planned modules as ready", () => {
    expect(getQualifiedManifest("M05")?.status).toBe("planned");
  });
});
