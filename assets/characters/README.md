# Biblioteca visual · MOMENTITOS

Siete identidades, 28 poses vectoriales y siete prompts de producción. Los SVG tienen fondo transparente y viewBox de 180 × 180. Se conservan en `assets/` (no se sirven automáticamente desde la aplicación). El arte 2D es funcional y editorial; no pretende ser arcilla 3D.

| Personaje | Identidad | Estado | Archivos |
|---|---|---|---|
| Momo | mensajero | SVG React existente · exportado | [Ficha](momo/README.md) · [SVG](momo/idle.svg) · [Prompt](momo/prompt.md) |
| Nubi | calma | SVG React existente · exportado | [Ficha](nubi/README.md) · [SVG](nubi/idle.svg) · [Prompt](nubi/prompt.md) |
| Miga | antojos | SVG React existente · exportado | [Ficha](miga/README.md) · [SVG](miga/idle.svg) · [Prompt](miga/prompt.md) |
| Pipo | aventura | SVG React existente · exportado | [Ficha](pipo/README.md) · [SVG](pipo/idle.svg) · [Prompt](pipo/prompt.md) |
| Lulu | conexión y afecto | propuesta · no integrada | [Ficha](lulu/README.md) · [SVG](lulu/idle.svg) · [Prompt](lulu/prompt.md) |
| Toto | ayuda | propuesta · no integrada | [Ficha](toto/README.md) · [SVG](toto/idle.svg) · [Prompt](toto/prompt.md) |
| Lumi | deseos | propuesta · no integrada | [Ficha](lumi/README.md) · [SVG](lumi/idle.svg) · [Prompt](lumi/prompt.md) |

## Regla de continuidad

Los cuatro personajes en `src/components/characters/` siguen siendo fuente de verdad del runtime. Estos SVG son instantáneas estáticas y no reemplazan los componentes. Hay un Momo legado (`src/components/MomoSvg.tsx`) y variantes dentro de las escenas; no deben convertirse en nuevos modelos maestros por accidente. Nubi, Miga y Pipo difieren de sus conceptos históricos; se conserva el arte implementado y se registra la discrepancia en sus fichas. Lulu, Toto y Lumi son propuestas basadas en el universo previo, no referencias aprobadas.

## Control de producción

1. Aprobar identidad y turnaround de cada personaje.
2. Generar renders independientes con los prompts y guardar referencia, modelo, seed (si aplica), versión, fecha y dimensiones.
3. Revisar silueta a 48, 96 y 180 px, continuidad, extremidades, margen y transparencia.
4. Solo tras aprobación: incorporar a React, catálogo, vista previa y tarjeta privada con asignación declarativa. Ver [mapa](../../docs/character-direction.md).
5. Validar con `node scripts/check-character-assets.mjs` y los tests de la aplicación si se modifica runtime.

[Manifest JSON](manifest.json) · [Auditoría](../../docs/gap-audit-2026-12-18.md).
