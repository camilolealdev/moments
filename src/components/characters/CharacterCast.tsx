import * as React from "react";
import { Momo } from "./Momo";
import { Nubi } from "./Nubi";
import { Pipo } from "./Pipo";
import { Miga } from "./Miga";
import styles from "./CharacterCast.module.css";

export function CharacterCast({ className }: { className?: string } = {}) {
  return (
    <section className={className ? `${styles.wrapper} ${className}` : styles.wrapper} aria-label="Momo y sus amigos">
      <ul className={styles.cast} role="list">
        <li>
          <Momo decorative pose="deliver" />
          <strong>Momo</strong>
          <span>Lleva tu mensaje</span>
        </li>
        <li>
          <Nubi decorative expression="sleepy" />
          <strong>Nubi</strong>
          <span>Te invita a descansar</span>
        </li>
        <li>
          <Pipo decorative pose="curious" />
          <strong>Pipo</strong>
          <span>Te saca a pasear</span>
        </li>
        <li>
          <Miga decorative pose="happy" />
          <strong>Miga</strong>
          <span>Comparte la merienda</span>
        </li>
      </ul>
    </section>
  );
}
