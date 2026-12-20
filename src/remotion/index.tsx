import * as React from "react";
import {
  AbsoluteFill, Composition, getStaticFiles, Img, interpolate, registerRoot,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { characterIds, characters, type CharacterId } from "../registries/characters";

// Entrada exclusiva de la CLI. No importar componentes de Next ni iniciar GSAP en el render.
const fps = 30;
const ink = "#253D33";
const cherry = "#E74749";
const cream = "#FFF5E5";
const honey = "#F0B45B";

function Ornament({ id, index, src }: { id: CharacterId; index: number; src: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { name, color } = characters[id];
  const hero = index === 0;
  const diameter = hero ? 354 : 270;
  const x = hero ? 540 : 212 + ((index - 1) % 3) * 328;
  const y = hero ? 601 : index <= 3 ? 1040 : 1440;
  const age = Math.max(0, frame - 8 - index * 17);
  const entrance = spring({ frame: age, fps, config: { damping: 14, stiffness: 120 } });
  const sway = Math.sin(age / fps * 3) * Math.exp(-age / fps * 1.2) * (index % 2 ? -14 : 14);
  const lift = Math.sin((frame / fps * 2 + index) * Math.PI / 2) * 6;

  return (
    <div style={{
      position: "absolute", left: x - diameter / 2, top: y - diameter / 2,
      width: diameter, transformOrigin: "50% -30px",
      transform: `rotate(${sway}deg) scale(${entrance})`,
    }}>
      <div style={{
        width: 38, height: 36, margin: "-30px auto -6px", borderRadius: "14px 14px 0 0",
        background: honey, boxShadow: `inset 0 0 0 4px ${ink}`,
      }} />
      <div style={{
        height: diameter, borderRadius: "50%", background: hero ? "#C8E4D1" : "#FFFCF6",
        boxShadow: `inset 0 0 0 5px ${ink}, inset 0 0 0 18px ${color}, 0 10px 0 #253D331A`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Img src={src} alt={name} style={{
          width: "88%", height: "88%", objectFit: "contain", transform: `translateY(${lift}px)`,
        }} />
      </div>
      <div style={{ marginTop: 17, fontWeight: 900, fontSize: hero ? 54 : 46, letterSpacing: -2 }}>
        {name}
      </div>
    </div>
  );
}

function Postcard() {
  const frame = useCurrentFrame();
  const files = React.useMemo(() => new Set(getStaticFiles().map(({ name }) => name)), []);
  const closing = interpolate(frame, [145, 166], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: cream, color: ink, textAlign: "center", fontFamily: "Arial, sans-serif" }}>
      <svg width="1080" height="1920" style={{ position: "absolute" }} aria-hidden="true">
        <path d="M-40 0 Q540 160 1120 0" fill="none" stroke={ink} strokeWidth="5" />
        {Array.from({ length: 13 }, (_, i) => {
          const t = (i + 1) / 14;
          return (
            <circle key={i} cx={1160 * t - 40} cy={320 * t * (1 - t) + 12}
              r="15" fill={[cherry, honey, "#83B198"][i % 3]} stroke={ink} strokeWidth="4" />
          );
        })}
        {[155, 285, 216, 925, 795, 864].map((x, i) => (
          <path key={x} fill={i % 2 ? cherry : honey}
            transform={`translate(${x} ${438 + (i % 3) * 145}) scale(${1 + 0.16 * Math.sin(frame / 12 + i)})`}
            d="M0 -43 Q5 -6 34 0 Q5 6 0 43 Q-5 6 -34 0 Q-5 -6 0 -43Z" />
        ))}
      </svg>
      <div style={{ marginTop: 120, fontSize: 138, fontWeight: 900, letterSpacing: -9 }}>
        momenti<span style={{ color: cherry }}>tos</span>
      </div>
      <div style={{ fontSize: 44, fontFamily: "Georgia, serif", fontStyle: "italic" }}>
        Siete amigos y 24 planes para compartir
      </div>
      {characterIds.map((id, index) => {
        const base = `images/characters/${id}`;
        const src = staticFile(files.has(`${base}.webp`) ? `${base}.webp` : `${base}.svg`);
        return <Ornament key={id} id={id} src={src} index={index} />;
      })}
      <div style={{
        position: "absolute", inset: "auto 0 0", height: 230, boxSizing: "border-box", paddingTop: 60,
        background: ink, color: cream, fontWeight: 800, fontSize: 44, letterSpacing: -1.5,
        borderRadius: "50% 50% 0 0 / 36px 36px 0 0", opacity: closing,
        transform: `translateY(${(1 - closing) * 50}px)`,
      }}>
        ¿A quién le regalas tiempo esta Navidad?
      </div>
    </AbsoluteFill>
  );
}

function RemotionRoot() {
  return (
    <Composition id="Momentitos" component={Postcard} width={1080} height={1920}
      fps={fps} durationInFrames={9 * fps} />
  );
}

registerRoot(RemotionRoot);
