import type { ExperienceManifest } from "@/lib/experiences";

export type ModuleManifest = ExperienceManifest & {
  sceneContract: {
    semanticStates: string[];
    primaryInteraction: string;
    reducedMotionFallback: string;
  };
  planner: {
    ingredients: string[];
    materials: string[];
    duration: string;
    preparation: string[];
    freeAlternative: string;
    economicAlternative: string;
    atHome: string;
    outdoors: string;
    remote?: string;
    safety: string;
    consent: string;
  };
  acceptance: string[];
};

export function assertModuleManifest(module: ModuleManifest): ModuleManifest {
  if (!module.id.match(/^M\d{2}$/)) throw new Error(`ID inválido: ${module.id}`);
  if (module.acceptance.length < 3) throw new Error(`${module.id} necesita criterios de aceptación`);
  if (module.sceneContract.semanticStates.length === 0) throw new Error(`${module.id} necesita estados semánticos`);
  return module;
}
