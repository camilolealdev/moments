import { describe, expect, it } from "vitest";
import manifest from "../../assets/characters/manifest.json";
import { characterForModule, characterIds, characters } from "./characters";

describe("Registro de personajes", () => {
  it("recoge los siete diseños aprobados con su identidad editorial", () => {
    const approved = manifest.characters.filter((item) => item.designApproval === "approved");
    expect(characterIds).toHaveLength(7);
    expect([...characterIds].sort()).toEqual(approved.map(({ id }) => id).sort());
    for (const id of characterIds) {
      const { name, role, color } = characters[id];
      expect(approved.find((item) => item.id === id)).toMatchObject({ name, role, color });
    }
  });

  it("asigna una sola vez cada módulo M01–M24 según la dirección aprobada", () => {
    const modules = manifest.characters.flatMap(({ id, suggestedModules }) =>
      suggestedModules.map((moduleId) => ({ moduleId, id })),
    );
    expect(modules.map(({ moduleId }) => moduleId).sort()).toEqual(
      Array.from({ length: 24 }, (_, index) => `M${String(index + 1).padStart(2, "0")}`),
    );
    for (const { moduleId, id } of modules) {
      expect(characterForModule(moduleId), moduleId).toBe(id);
    }
  });

  it.each(["", "M00", "M25", "m02", "M2", "constructor", "__proto__"])(
    "usa Momo para un identificador desconocido (%s)",
    (id) => expect(characterForModule(id)).toBe("momo"),
  );
});
