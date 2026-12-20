// Diseños aprobados en assets/characters/manifest.json. El orden conserva el elenco original.
export const characters = {
  momo: {
    name: "Momo", role: "mensajero", color: "#FFF5E5",
    description: "una estrella con bufanda cereza", caption: "Lleva tu mensaje",
  },
  nubi: {
    name: "Nubi", role: "calma", color: "#CBB9EA",
    description: "una nube lila con manta crema", caption: "Te invita a descansar",
  },
  pipo: {
    name: "Pipo", role: "aventura", color: "#BAD578",
    description: "un brote de dos hojas con bufanda verde", caption: "Te saca a pasear",
  },
  miga: {
    name: "Miga", role: "antojos", color: "#FFC46E",
    description: "un panecito dorado con pepitas", caption: "Comparte la merienda",
  },
  lulu: {
    name: "Lulu", role: "conexión y afecto", color: "#FFC6D7",
    description: "un corazón rosa con un parche crema", caption: "Te guarda un abrazo",
  },
  toto: {
    name: "Toto", role: "ayuda", color: "#F5C6A8",
    description: "un trébol color melocotón con bolsillo coral", caption: "Te echa una mano",
  },
  lumi: {
    name: "Lumi", role: "deseos", color: "#FBE39A",
    description: "una luna creciente con un destello de miel", caption: "Pide un deseo contigo",
  },
} as const;

export type CharacterId = keyof typeof characters;
export const characterIds = Object.keys(characters) as readonly CharacterId[];

type Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
type ModuleId = `M0${Digit}` | `M1${0 | Digit}` | `M2${0 | 1 | 2 | 3 | 4}`;

// docs/character-direction.md — el personaje de la tarjeta puede diferir del motivo de la escena.
const byModule = {
  M01: "momo", M02: "nubi", M03: "pipo", M04: "lulu",
  M05: "miga", M06: "miga", M07: "miga", M08: "miga",
  M09: "momo", M10: "pipo", M11: "lulu", M12: "lulu",
  M13: "lulu", M14: "momo", M15: "lumi", M16: "nubi",
  M17: "toto", M18: "toto", M19: "pipo", M20: "toto",
  M21: "lumi", M22: "pipo", M23: "momo", M24: "lumi",
} as const satisfies Record<ModuleId, CharacterId>;

export function characterForModule(moduleId: string): CharacterId {
  return Object.hasOwn(byModule, moduleId) ? byModule[moduleId as ModuleId] : "momo";
}
