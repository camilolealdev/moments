"use client";

import * as React from "react";
import { gsap } from "gsap";
import { characters, type CharacterId } from "../../registries/characters";
import { gestureFrames, type Gesture } from "./mascotMotion";

export type MascotProps = {
  id: CharacterId;
  size?: number;
  decorative?: boolean;
  motion?: Gesture | "none";
};

export function Mascot({ id, size = 180, decorative = false, motion = "none" }: MascotProps) {
  const portrait = React.useRef<HTMLImageElement>(null);
  const { name, description } = characters[id];
  const base = `/images/characters/${id}`;

  React.useEffect(() => {
    const image = portrait.current;
    if (!image || motion === "none" || !window.matchMedia) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) return;

    const timeline = gsap.timeline({ defaults: { ease: "sine.inOut" } });
    for (const frame of gestureFrames(id, motion)) timeline.to(image, frame);
    timeline.to(image, { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, duration: 0.24 });

    let stopped = false;
    function stop() {
      if (stopped) return;
      stopped = true;
      preference.removeEventListener("change", stop);
      timeline.revert();
    }
    preference.addEventListener("change", stop);
    return stop;
  }, [id, motion]);

  return (
    // El archivo local tiene un respaldo SVG si falla la descarga o la decodificación WebP.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={id}
      ref={portrait}
      alt={decorative ? "" : `${name}, ${description}`}
      aria-hidden={decorative || undefined}
      width={size}
      height={size}
      style={{ maxWidth: "100%", height: "auto", objectFit: "contain" }}
      draggable={false}
      src={`${base}.webp`}
      onError={({ currentTarget }) => {
        if (currentTarget.getAttribute("src") === `${base}.webp`) {
          currentTarget.src = `${base}.svg`;
        }
      }}
    />
  );
}
