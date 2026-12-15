import * as React from "react";
import { Character, type CharacterProps } from "./Character";

export function Nubi(props: CharacterProps) {
  return (
    <Character {...props} color="#cbb9ea" description="Nubi, una nube lila arropada con su manta">
      <path d="M51 55c3-39 59-46 72-12 18-6 33 10 29 31 33 21 11 69-23 61-9 21-33 17-42 11-14 11-33 6-40-10C5 142 0 73 31 75q1-18 20-20Z" />
      <path d="M62 49q6-18 26-17M32 87l3-3" fill="none" stroke="#f6edff" strokeWidth="7" />
      <path d="M32 115q63 14 104-3c19-8 23 14 13 24q-18 16-57 13-44 6-60-11Z" fill="#9983c9" />
      <path d="M40 112q48 15 98-4c12-5 18 10 7 15q-53 23-108 6c-10-4-8-20 3-17Z" fill="#fff5e5" />
      <path d="m53 120-1 4m17-1-1 4m17-3v4m16-5 1 4m15-6 1 4m14-9 2 4" stroke="#e98979" strokeWidth="3" />
      <path d="M26 22a15 15 0 0 0 17 19A15 15 0 1 1 26 22Z" fill="#f5bd5a" strokeWidth="3" />
    </Character>
  );
}
