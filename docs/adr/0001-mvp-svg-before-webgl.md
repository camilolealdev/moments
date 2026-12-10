# ADR 0001 — SVG accesible antes de WebGL

## Decisión

La primera vertical usa SVG/CSS + GSAP como representación canónica. Three.js/R3F queda como capa progresiva para módulos que requieran profundidad, no como requisito de carga.

## Motivo

M01 necesita validar el modelo de regalo, la personalización y la redención antes de pagar el coste de una escena 3D. SVG preserva la dirección Bubble Doodle, funciona en móvil, permite reduced motion y mantiene una ruta sin WebGL.

## Consecuencia

La API de escenas debe separar estado semántico (`idle`, `happy`, `deliver`) de transformaciones. Cuando llegue R3F, reutilizará el mismo manifiesto y no cambiará el contrato de negocio.
