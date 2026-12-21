# Prompts adaptados — Momentitos

> Documento histórico de la fase M01. Actualmente las 24 escenas están disponibles para demo y existe canje privado persistente. Para la producción actual de personajes, consultar [kit y prompts individuales](../assets/characters/README.md); para arquitectura ver [estado actual](architecture.md).

Este documento transforma la mecánica del material de referencia de Kilnhouse a Momentitos. La intención se conserva —director de escenas, rig, preloader, personajes, partículas y performance— pero el producto, los assets y los contratos son propios de las tarjetas emocionales.

## Prompt maestro adaptado

```text
Construye Momentitos, una plataforma de 24 tarjetas digitales interactivas para regalar tiempo en cualquier ocasión, incluso porque sí. Cada tarjeta contiene una promesa personal, una escena visual, planner, enlaces de búsqueda y un cupón redimible mediante confirmación futura del remitente.

Stack actual: Next App Router, React, TypeScript strict, GSAP, Zustand, Zod, Vitest y Playwright. Usa SVG/CSS como ruta base accesible. Usa R3F/Three, Remotion, Neon/Drizzle, Rive, Lenis o Howler solo cuando el módulo tenga un requerimiento verificable.

Dirección: Minimalist Bubble Doodle + 3D Cartoon + Rubber Hose + Soft Clay. Momo es una estrella orgánica crema con ojos ovalados, mejillas rosadas, extremidades flexibles y bufanda cereza. Todos los personajes deben conservar silueta, paleta, proporciones y estados semánticos reutilizables.

Implementa primero M01 — Dos cafés, cero afán. La escena contiene dos tazas que se acercan, vapor con forma de corazón, una dedicatoria y un cupón de dos unidades. La redención actual debe ser una simulación claramente etiquetada.
```

## Mapeo de mecánicas

| Mecánica de referencia | Adaptación |
|---|---|
| Rig mutable | `sceneState` semántico + refs GSAP; no `setState` por frame |
| Scroll director | director por tarjeta cuando existan varias escenas; M01 usa timeline local |
| Slider de producto | catálogo de 24 experiencias con estado `ready/planned` |
| Can label painting | manifiesto de escena + SVG/Canvas por módulo |
| Character face/breath | `MomoSvg` con poses `idle`, `curious`, `happy`, `deliver` |
| Ingredient storm | planner de ingredientes y visuales de apoyo, con fallback de texto |
| Preloader | apertura de sobre y carga progresiva, solo después de medir necesidad |
| Six-pack/cart | paquete de tarjetas y checkout futuro, no parte de M01 |
| Adaptive DPR | progressive enhancement; la ruta SVG no exige GPU |
| Fly-to-cart | futura animación de tarjeta hacia checkout |

## Contrato de cada tarjeta

```ts
type ExperienceManifest = {
  id: `M${string}`;
  title: string;
  status: "ready" | "planned";
  scene: "coffee" | "rest" | "walk" | "hug" | "food" | "game" | "call" | "letter" | "music" | "help" | "custom";
  copy: { promise: string; hint: string };
  palette: { accent: string; surface: string; ink: string };
  planner: { ingredients: string[]; duration: string; freeAlternative: string };
  interaction: string;
  redemption: { units: number; consentRequired: boolean };
};
```

## Guardas de implementación

- No inventar cafeterías, precios o disponibilidad.
- Las búsquedas externas reciben solo ciudad/categoría y pasan por allowlist.
- No enviar nombres, dedicatorias o tokens a proveedores externos.
- Cada escena tiene fallback de texto y `prefers-reduced-motion`.
- No declarar M02–M24 como terminadas hasta tener interacción y test propios.
