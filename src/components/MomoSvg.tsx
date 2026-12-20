import { Momo } from "./characters/Momo";
import type { CharacterPose } from "./characters/Character";

export function MomoSvg({ pose = "idle" }: { pose?: CharacterPose }) {
  return <Momo pose={pose} className={`momo momo--${pose}`} label="Momo, mensajero de los momentitos" />;
}
