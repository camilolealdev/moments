---
name: gsap
description: Animaciones GSAP en componentes React de Momentitos con limpieza y movimiento reducido.
---

# gsap · Momentitos

## Contrato React/GSAP de este proyecto
- Usar `gsap` ya instalado y `src/components/characters/mascotMotion.ts` como fuente para gestos.
- Animar refs o elementos dentro del componente en `useEffect`, preferiblemente con `gsap.context` cuando hay múltiples targets; revertir la timeline/contexto al desmontar o cambiar props.
- Consultar `prefers-reduced-motion`; no crear animaciones cuando está activado. Mantener la acción, la descripción accesible y el foco.
- Animar `x`, `y`, `xPercent`, `yPercent`, `scale`, `rotation`, `autoAlpha`; evitar animar geometría de layout en cada frame.
- Mantener los gestos finitos; no usar timers globales, `setState` por frame ni selectores sin scope.
- Probar desmontaje, cambio de personaje, fallo WebP→SVG y variación de movimiento reducido.
- La variante original del catálogo se refiere a **HyperFrames** y su registro `window.__timelines`. NO usar ese contrato aquí: Momentitos ejecuta animación interactiva en React.

Fuente y ampliación: https://github.com/camilolealdev/superduperskills/blob/master/skills/gsap/SKILL.md
