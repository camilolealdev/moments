import type { CharacterId } from "../../registries/characters";

export const gestures = ["wave", "curious", "happy", "deliver", "idle", "celebrate"] as const;
export type Gesture = (typeof gestures)[number];

// Desplazamientos en % del retrato. El signo de la inclinación marca el lado del saludo.
const profiles = {
  momo: { tilt: 12, lift: 12, stride: 6, tempo: 1 },
  nubi: { tilt: -5, lift: 7, stride: 4, tempo: 1.6 },
  pipo: { tilt: 16, lift: 17, stride: 9, tempo: 0.82 },
  miga: { tilt: -10, lift: 9, stride: 5, tempo: 0.94 },
  lulu: { tilt: 8, lift: 8, stride: 3, tempo: 1.15 },
  toto: { tilt: -13, lift: 10, stride: 7, tempo: 1.08 },
  lumi: { tilt: 18, lift: 14, stride: 8, tempo: 1.35 },
} satisfies Record<CharacterId, { tilt: number; lift: number; stride: number; tempo: number }>;

export function gestureFrames(id: CharacterId, gesture: Gesture) {
  const { tilt, lift, stride, tempo } = profiles[id];
  const step = (seconds: number, x: number, y: number, rotation: number, scale = 1) => ({
    duration: seconds * tempo, xPercent: x, yPercent: y, rotation, scale,
  });

  switch (gesture) {
    case "wave":
      return [step(0.18, 0, -2, tilt), step(0.26, 0, -2, -tilt), step(0.2, 0, -1, tilt / 2)];
    case "curious":
      return [step(0.28, stride, -2, tilt, 1.07), step(0.32, stride, -4, tilt / 2, 1.1)];
    case "happy":
      return [step(0.12, 0, 2, 0, 0.94), step(0.25, 0, -lift, tilt / 3), step(0.2, 0, 1, 0, 0.97)];
    case "deliver":
      return [step(0.22, -stride, 0, -tilt / 2, 0.93), step(0.32, stride, -3, tilt / 2, 1.1)];
    case "idle":
      return [step(0.75, 0, -lift / 3, 0, 1.04), step(0.7, 0, 0, 0, 0.99)];
    case "celebrate":
      return [
        step(0.22, -stride, -lift, -tilt), step(0.18, 0, 0, 0, 0.96),
        step(0.22, stride, -lift, tilt), step(0.18, 0, 0, 0, 1.05),
      ];
  }
}
