import { m02Manifest } from "./M02/manifest";
import { m03Manifest } from "./M03/manifest";
import { m04Manifest } from "./M04/manifest";
import { m05Manifest } from "./M05/manifest";
import { m06Manifest } from "./M06/manifest";
import { M07_MANIFEST } from "./M07/manifest";
import { m08Manifest } from "./M08/manifest";
import { m09Manifest } from "./M09/manifest";
import { m10Manifest } from "./M10/manifest";
import { m11Manifest } from "./M11/manifest";
import { m12Manifest } from "./M12/manifest";
import { m13Manifest } from "./M13/manifest";
import { m14Manifest } from "./M14/manifest";
import { m15Manifest } from "./M15/manifest";
import { m16Manifest } from "./M16/manifest";
import { m17Manifest } from "./M17/manifest";
import { m18Manifest } from "./M18/manifest";
import { m19Manifest } from "./M19/manifest";
import { m20Manifest } from "./M20/manifest";
import { m21Manifest } from "./M21/manifest";
import { m22Manifest } from "./M22/manifest";
import { m23Manifest } from "./M23/manifest";
import { m24Manifest } from "./M24/manifest";
import type { ModuleManifest } from "./types";

/** Manifests authored by delegated agents and validated by the module contract suite. */
export const qualifiedManifests: ModuleManifest[] = [
  m02Manifest,
  m03Manifest,
  m04Manifest,
  m05Manifest,
  m06Manifest,
  M07_MANIFEST,
  m08Manifest,
  m09Manifest,
  m10Manifest,
  m11Manifest,
  m12Manifest,
  m13Manifest,
  m14Manifest,
  m15Manifest,
  m16Manifest,
  m17Manifest,
  m18Manifest,
  m19Manifest,
  m20Manifest,
  m21Manifest,
  m22Manifest,
  m23Manifest,
  m24Manifest,
];

export function getQualifiedManifest(id: string): ModuleManifest | undefined {
  return qualifiedManifests.find((module) => module.id === id);
}
