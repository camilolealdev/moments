"use client";

import { useState } from "react";
import Image from "next/image";
import { MomoSvg } from "./MomoSvg";
import styles from "./HeroAsset.module.css";

export function HeroAsset() {
  const [imageFailed, setImageFailed] = useState(false);

  if (imageFailed) return <MomoSvg pose="happy" />;

  return (
    <Image
      className={styles.image}
      width={1752}
      height={897}
      src="/images/momentitos-hero.png"
      loading="eager"
      alt="Momo llevando un sobre junto a dos cafés, una manta y un regalo"
      decoding="async"
      fetchPriority="high"
      onError={() => setImageFailed(true)}
    />
  );
}
