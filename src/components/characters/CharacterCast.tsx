"use client";

import * as React from "react";
import { characters, characterIds, type CharacterId } from "../../registries/characters";
import { Mascot } from "./Mascot";
import { gestures, type Gesture } from "./mascotMotion";
import styles from "./CharacterCast.module.css";

const greeting = {
  momo: "deliver", nubi: "idle", pipo: "happy", miga: "curious",
  lulu: "wave", toto: "wave", lumi: "celebrate",
} satisfies Record<CharacterId, Gesture>;

const responses = {
  wave: "te saluda.",
  curious: "se acerca a escucharte.",
  happy: "da un salto de alegría.",
  deliver: "te entrega una carta.",
  idle: "respira contigo.",
  celebrate: "baila contigo.",
} satisfies Record<Gesture, string>;

export function CharacterCast({ className }: { className?: string } = {}) {
  const [active, setActive] = React.useState<{ id: CharacterId; gesture: Gesture } | null>(null);

  function greet(id: CharacterId) {
    setActive((current) => ({
      id,
      gesture: current?.id === id
        ? gestures[(gestures.indexOf(current.gesture) + 1) % gestures.length]
        : greeting[id],
    }));
  }

  return (
    <section className={className ? `${styles.wrapper} ${className}` : styles.wrapper} aria-label="Momo y sus amigos">
      <div className={styles.panel}>
        <p role="status" aria-atomic="true">
          {active
            ? `${characters[active.id].name} ${responses[active.gesture]}`
            : "Elige a quién saludar"}
        </p>
        <ul className={styles.cast} role="list">
          {characterIds.map((id) => (
            <li key={id}>
              <button type="button" onClick={() => greet(id)} aria-label={`Saludar a ${characters[id].name}`}>
                <Mascot id={id} size={112} decorative motion={active?.id === id ? active.gesture : "none"} />
                <strong>{characters[id].name}</strong>
              </button>
              <span>{characters[id].caption}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
