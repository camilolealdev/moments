import * as React from "react";

export type CharacterPose = "idle" | "curious" | "happy" | "deliver";
export type CharacterExpression = "smile" | "curious" | "happy" | "sleepy" | "wink";

export type CharacterProps = {
  pose?: CharacterPose;
  expression?: CharacterExpression;
  size?: number;
  className?: string;
  decorative?: boolean;
  label?: string;
  ref?: React.Ref<SVGSVGElement>;
};

const poses = {
  idle: { face: "smile", tilt: 0, arms: "M42 108Q16 112 20 127M138 108Q164 112 160 127" },
  curious: { face: "curious", tilt: -7, arms: "M43 107Q15 112 23 131M138 108Q162 132 122 122" },
  happy: { face: "happy", tilt: 5, arms: "M43 109Q15 110 14 80M137 109Q165 110 166 80" },
  deliver: { face: "wink", tilt: 0, arms: "M43 108Q16 108 17 127M137 109Q160 108 155 82" },
} as const;

function Face({ expression }: { expression: CharacterExpression }) {
  const curious = expression === "curious";
  return (
    <g stroke="none" fill="#242424" data-expression={expression}>
      <g fill="#f5a994">
        <ellipse cx="56" cy="99" rx="10" ry="7" />
        <ellipse cx="124" cy="99" rx="10" ry="7" />
      </g>
      {expression === "sleepy" || expression === "happy" ? (
        <path
          d={expression === "sleepy" ? "M61 84q9 11 18 0m22 0q9 11 18 0" : "M61 88q9-17 18 0m22 0q9-17 18 0"}
          fill="none" stroke="#242424" strokeWidth="5"
        />
      ) : (
        <g transform={curious ? "translate(4 -3)" : undefined}>
          <ellipse cx="70" cy="84" rx="6" ry="10" />
          <circle cx="72" cy="80" r="2" fill="white" />
          {expression === "wink" ? (
            <path d="M102 86q8-13 16 0" fill="none" stroke="#242424" strokeWidth="5" />
          ) : (
            <>
              <ellipse cx="110" cy="84" rx="6" ry="10" />
              <circle cx="112" cy="80" r="2" fill="white" />
            </>
          )}
          {curious && <path d="M103 66q7-5 14 0" stroke="#242424" fill="none" />}
        </g>
      )}
      {curious ? (
        <ellipse cx="93" cy="100" rx="4" ry="5" />
      ) : expression === "happy" ? (
        <>
          <path d="M78 96q12 4 24 0c0 20-24 20-24 0Z" />
          <path fill="#f5a994" d="M84 106q6-6 12 0q-6 6-12 0Z" />
        </>
      ) : (
        <path d="M81 98q9 11 18 0" fill="none" stroke="#242424" />
      )}
    </g>
  );
}

type PortraitProps = CharacterProps & {
  description: string;
  color: string;
  children: React.ReactNode;
};

export function Character({
  description, color, children, pose = "idle", expression, size = 180,
  className, label, decorative = false, ref,
}: PortraitProps) {
  const { face, tilt, arms } = poses[pose];
  const caption = pose === "deliver" ? `${description}, con un sobre` : description;
  return (
    <svg
      ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"
      width={size} height={size} style={{ maxWidth: "100%", height: "auto" }}
      className={className} data-pose={pose} focusable="false"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label?.trim() || caption}
      aria-hidden={decorative || undefined}
      fill={color} stroke="#253d33" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
    >
      <ellipse cx="90" cy="163" rx="49" ry="7" fill="#253d33" opacity=".12" stroke="none" />
      <g transform={`rotate(${tilt} 90 90)`}>
        <ellipse cx="64" cy="147" rx="16" ry="12" transform="rotate(-18 64 147)" />
        <ellipse cx="116" cy="147" rx="16" ry="12" transform="rotate(18 116 147)" />
        {children}
        <Face expression={expression ?? face} />
        <path d={arms} fill="none" strokeWidth="18" />
        <path d={arms} fill="none" stroke={color} strokeWidth="10" />
        {pose === "deliver" && (
          <g transform="rotate(13 149 65)" strokeWidth="3.5">
            <rect x="125" y="47" width="48" height="35" rx="6" fill="#fff5e5" />
            <path d="m128 51 21 16 21-16" fill="none" />
            <path d="M149 75c-19-11-6-22 0-13 6-9 19 2 0 13Z" fill="#e74749" stroke="none" />
          </g>
        )}
      </g>
    </svg>
  );
}
