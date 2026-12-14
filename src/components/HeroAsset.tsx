"use client";

import { useState } from "react";
import { MomoSvg } from "./MomoSvg";
import styles from "./HeroAsset.module.css";

export function HeroAsset() {
  const [imageFailed, setImageFailed] = useState(false);

  if (imageFailed) return <MomoSvg pose="happy" />;

  return (
    <img
      className={styles.image}
      src="./images/momentitos-hero.png"
      alt="Momo llevando un sobre junto a dos cafés, una manta y un regalo"
      decoding="async"
      fetchPriority="high"
      onError={() => setImageFailed(true)}
    />
  );
}
