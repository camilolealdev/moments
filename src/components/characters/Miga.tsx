import * as React from "react";
import { Character, type CharacterProps } from "./Character";

export function Miga(props: CharacterProps) {
  return (
    <Character {...props} color="#ffc46e" description="Miga, un panecito dorado con pepitas">
      <path d="M43 62c-3-21 17-33 32-27 14-20 43-13 48 5 16-5 33 10 30 28 24 14 12 47-3 49-2 30-39 42-60 29-20 13-57 4-60-30C6 106 9 69 43 62Z" />
      <path d="M42 116q13 28 48 18 27 11 49-18-5 29-49 26-39 6-48-26Z" fill="#e49c48" stroke="none" />
      <path d="M55 56q2-10 13-11m18-7q8-6 18-1" fill="none" stroke="#ffe5aa" strokeWidth="7" />
      <path d="m82 54 5-2m20-4 4 3m16 10 5-2" stroke="#985031" strokeWidth="6" />
      <path d="M90 130c-16-8-6-19 0-12 6-7 16 4 0 12Z" fill="#fff5e5" stroke="none" />
      <path d="m21 37 7 6m-15 6 10 3m123-23 6-9m3 16 9-4" stroke="#dd6941" strokeWidth="5" />
    </Character>
  );
}
