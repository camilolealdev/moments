# Momentitos

24 ideas para regalar tiempo cualquier día del año. Puedes empezar con una dedicatoria de ejemplo o escribir la tuya. Elige un plan en la portada o en `/modulos/`, personalízalo en `/crear/` y guarda tu acceso personal. Comparte solo el enlace de regalo. La persona invitada solicita el canje y puede proponer una fecha. Regresa con tu acceso para aprobar y finalmente registrar que realizaron el plan.

## Instalación

Usa Node 24 y `npm ci`. Aplica [el esquema](db/001_cards.sql) y [la ampliación de seguridad](db/002_card_security.sql) en ese orden a una base de PostgreSQL de Neon y configura `DATABASE_URL` en el entorno del servidor. Para desarrollo usa una base separada y `npm run dev`. Para producción ejecuta `npm run build` y `npm start` con la configuración de Next.js. Si falta la conexión, las rutas de tarjetas devuelven 503.

## Pruebas

Ejecuta `npm run skills:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npx playwright install chromium` y `npm run test:e2e`. Las pruebas de navegador crean una base SQLite temporal y la eliminan al terminar. No compartas enlaces reales en trazas ni informes.

Consulta [el modelo de acceso y sus límites](docs/adr/0003-tarjetas-privadas.md) y [los criterios de aceptación](.speckit/specs/tarjeta-privada.md).

## Documentación y arte

- [Fases 4–14 · criterios de aceptación](.speckit/specs/coleccion-visual.md) · [Guía de verificación](docs/release-fases-4-14.md)
- [Auditoría del 18/12 y backlog priorizado](docs/gap-audit-2026-12-18.md)
- [Biblioteca de siete personajes: SVG, fichas y prompts](assets/characters/README.md)
- [Mapa editorial de las 24 experiencias](docs/character-direction.md)
- [Arquitectura](docs/architecture.md) · [Inventario](docs/assets-inventory.md) · [Roadmap](ROADMAP.md)

El [manifiesto](assets/characters/manifest.json) registra siete diseños aprobados. La verificación de los archivos y de su integración sigue el inventario del sprint. El laboratorio simula el canje y el recorrido privado guarda los cambios por rol. No hay compras, reservas ni envío automático. La gestión permite revocar enlaces, reemplazarlos y eliminar la tarjeta. Guarda el código de recuperación una sola vez y separado del enlace de regalo. La tarjeta caduca a los 365 días. Consulta [el contrato de seguridad](db/card-security.md).

## Recursos

Ejecuta `npm run assets:check` para contrastar las exportaciones con los diseños. `npm run assets:characters` y `npm run assets:thumbnails` regeneran los retratos y las escenas, en ese orden. `npm run video` produce la pieza vertical con Remotion. Estos pasos están separados de la compilación del sitio.

## Skills de agentes y estado de cierre

La selección local y verificada se documenta en [`.agents/ACTIVE-SKILLS.json`](.agents/ACTIVE-SKILLS.json) y [`.Codex/.skills-selected.json`](.Codex/.skills-selected.json). Las guías de token savings, GSAP, motion, Remotion, accesibilidad y pruebas viven en `.agents/skills/`. Ejecuta `npm run skills:check` para confirmar que la selección corresponde a archivos reales. No es una instalación global de skills en ChatGPT. Consulta el [cierre y pendientes reales](docs/cierre-2026-12-22.md).
