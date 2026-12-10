"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { MomoSvg } from "./MomoSvg";

export function CoffeeScene() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const leftCupRef = useRef<SVGGElement>(null);
  const rightCupRef = useRef<SVGGElement>(null);
  const heartRef = useRef<SVGPathElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!sceneRef.current || !leftCupRef.current || !rightCupRef.current || !heartRef.current) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const context = gsap.context(() => {
      gsap.set(leftCupRef.current, { x: -28, rotation: -4, transformOrigin: "50% 100%" });
      gsap.set(rightCupRef.current, { x: 28, rotation: 4, transformOrigin: "50% 100%" });
      gsap.set(heartRef.current, { opacity: 0, strokeDasharray: 180, strokeDashoffset: 180 });
      if (reduceMotion) {
        gsap.set([leftCupRef.current, rightCupRef.current], { x: 0, rotation: 0 });
      }
    }, sceneRef);
    return () => context.revert();
  }, []);

  const reveal = () => {
    if (revealed || !leftCupRef.current || !rightCupRef.current || !heartRef.current) return;
    setRevealed(true);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      gsap.set([leftCupRef.current, rightCupRef.current, heartRef.current], { x: 0, rotation: 0, opacity: 1, strokeDashoffset: 0 });
      return;
    }
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .to(leftCupRef.current, { x: 0, rotation: 0, duration: 1.05 }, 0)
      .to(rightCupRef.current, { x: 0, rotation: 0, duration: 1.05 }, 0)
      .to(heartRef.current, { opacity: 1, strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }, 0.55)
      .to(sceneRef.current, { y: -4, duration: 0.18, yoyo: true, repeat: 1, ease: "power1.inOut" }, 1.05);
  };

  return (
    <div className="coffee-scene" ref={sceneRef}>
      <div className="coffee-scene__momo"><MomoSvg pose={revealed ? "happy" : "curious"} /></div>
      <svg viewBox="0 0 520 300" className="coffee-scene__svg" role="img" aria-label="Dos tazas acercándose y vapor con forma de corazón">
        <defs>
          <linearGradient id="coffeeCup" x1="0" x2="1"><stop stopColor="#E74749" /><stop offset="1" stopColor="#B8323A" /></linearGradient>
        </defs>
        <path d="M105 245h310" stroke="#253D33" strokeWidth="8" strokeLinecap="round" opacity=".14" />
        <g ref={leftCupRef} className="coffee-cup">
          <path d="M55 152h110v58c0 27-22 49-49 49h-12c-27 0-49-22-49-49Z" fill="url(#coffeeCup)" stroke="#253D33" strokeWidth="5" />
          <path d="M165 166h19c20 0 27 31 0 39h-19" fill="none" stroke="#253D33" strokeWidth="5" />
          <ellipse cx="110" cy="152" rx="55" ry="15" fill="#6A3F2A" stroke="#253D33" strokeWidth="5" />
          <path d="M88 113c-13-20 15-24 2-48M119 113c-11-18 15-22 3-46" fill="none" stroke="#E7A788" strokeWidth="5" strokeLinecap="round" opacity=".8" />
        </g>
        <g ref={rightCupRef} className="coffee-cup">
          <path d="M355 152h110v58c0 27-22 49-49 49h-12c-27 0-49-22-49-49Z" fill="#F0B45B" stroke="#253D33" strokeWidth="5" />
          <path d="M355 166h-19c-20 0-27 31 0 39h19" fill="none" stroke="#253D33" strokeWidth="5" />
          <ellipse cx="410" cy="152" rx="55" ry="15" fill="#6A3F2A" stroke="#253D33" strokeWidth="5" />
          <path d="M388 113c-13-20 15-24 2-48M419 113c-11-18 15-22 3-46" fill="none" stroke="#E7A788" strokeWidth="5" strokeLinecap="round" opacity=".8" />
        </g>
        <path ref={heartRef} d="M260 128c-27-28-65 12 0 53 65-41 27-81 0-53Z" fill="none" stroke="#E74749" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="coffee-scene__caption">{revealed ? "El vapor guardaba un corazón." : "Dos tazas. Cero afán."}</div>
      <button className="button button--accent" onClick={reveal} disabled={revealed}>
        {revealed ? "Momentito revelado" : "Acercar las tazas"}
      </button>
    </div>
  );
}
