import * as React from "react";
import { Character, type CharacterProps } from "./Character";

export function Pipo(props: CharacterProps) {
  return (
    <Character {...props} color="#bad578" description="Pipo, un brote verde con bufanda de paseo">
      <path d="M88 49Q54 50 49 17q34-8 39 32ZM89 48q0-42 45-37-2 37-45 37Z" fill="#79b674" />
      <path d="M67 28q13 6 22 21 9-18 25-25" fill="none" strokeWidth="3" />
      <path d="M90 43c35 0 58 20 58 55s-25 52-58 52-58-20-58-52 23-55 58-55Z" />
      <path d="M48 74q5-12 21-17" fill="none" stroke="#e7f3b7" strokeWidth="7" />
      <path d="M47 119q37 24 87-2-6 28-44 29-35 1-43-27Z" stroke="none" fill="#96bd68" />
      <g fill="#4f9f70">
        <path d="M62 126q-10 13-31 10l4 17q22 3 38-17Z" />
        <path d="M47 111q43 17 86 0c14-5 17 14 6 18q-51 19-99-1c-11-5-5-22 7-17Z" />
      </g>
      <path d="M46 140v10m9-12 3 8" stroke="#fff5e5" strokeWidth="3" />
      <circle cx="69" cy="126" r="6" fill="#f7bf61" strokeWidth="3" />
    </Character>
  );
}
