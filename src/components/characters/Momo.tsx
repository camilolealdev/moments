import * as React from "react";
import { Character, type CharacterProps } from "./Character";

export function Momo(props: CharacterProps) {
  return (
    <Character {...props} color="#fff5e5" description="Momo, la estrella mensajera con bufanda cereza">
      <path d="M90 15c16 0 19 22 31 28 12 6 35-2 40 12 6 15-14 24-16 36-2 12 11 30-1 41-12 10-30-1-42 8-9 7-12 15-22 13-12-2-12-16-27-20-12-3-24 4-30-9-6-13 10-26 8-38-2-11-17-19-11-33 6-13 26-6 37-12C68 35 74 15 90 15Z" />
      <path d="M27 64q-5-11 11-12l18-2m22-14 7-8" fill="none" stroke="white" strokeWidth="7" />
      <path d="M41 111q46 25 101-5l-2 15q-47 29-99 4Z" stroke="none" fill="#f4d7af" />
      <g fill="#e74749">
        <path d="M116 128q15 11 33 10l-6 19q-23-2-36-22Z" />
        <path d="M48 113q39 15 82-2c14-6 21 13 8 20-22 12-71 15-97 1-11-6-5-24 7-19Z" />
      </g>
      <path d="M47 120q12 5 26 6" fill="none" stroke="#ff9a85" />
      <path d="m32 14 3 10 10 3-10 3-3 10-3-10-10-3 10-3Zm106 5 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#e74749" stroke="none" />
    </Character>
  );
}
