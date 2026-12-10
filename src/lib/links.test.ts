import { describe, expect, it } from "vitest";
import { buildAuthorizedResourceUrl, buildGoogleMapsSearchUrl, buildYouTubeSearchUrl } from "./links";

describe("safe external links", () => {
  it("encodes a city for Maps", () => {
    expect(buildGoogleMapsSearchUrl("cafeterías en Bogotá")).toContain("cafeter%C3%ADas%20en%20Bogot%C3%A1");
  });

  it("encodes YouTube search terms", () => {
    expect(buildYouTubeSearchUrl("café filtrado")).toContain("caf%C3%A9%20filtrado");
  });

  it("allows only approved HTTPS hosts", () => {
    expect(buildAuthorizedResourceUrl("https://example.com/guide", ["example.com"])).toBe("https://example.com/guide");
    expect(() => buildAuthorizedResourceUrl("http://example.com/guide", ["example.com"])).toThrow();
    expect(() => buildAuthorizedResourceUrl("https://evil.example/guide", ["example.com"])).toThrow();
  });
});
