# Momentitos

24 ideas para regalar tiempo. Elige un plan en la portada o en `/modulos/`, personalízalo en `/crear/` y guarda tu acceso personal. Comparte solo el enlace de regalo. La persona invitada solicita el canje y puede proponer una fecha. Regresa con tu acceso para aprobar y finalmente registrar que realizaron el plan.

## Instalación

Usa Node 24 y `npm ci`. Aplica [el esquema](db/001_cards.sql) a una base de PostgreSQL de Neon y configura `DATABASE_URL` en el entorno del servidor. Para desarrollo usa una base separada y `npm run dev`. Para producción ejecuta `npm run build` y `npm start` con la configuración de Next.js. Si falta la conexión, las rutas de tarjetas devuelven 503.

## Pruebas

Ejecuta `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npx playwright install chromium` y `npm run test:e2e`. Las pruebas de navegador crean una base SQLite temporal y la eliminan al terminar. No compartas enlaces reales en trazas ni informes.

Consulta [el modelo de acceso y sus límites](docs/adr/0003-tarjetas-privadas.md) y [los criterios de aceptación](.speckit/specs/tarjeta-privada.md).

## Documentación y arte

- [Auditoría actual y backlog priorizado](docs/gap-audit-2026-12-18.md)
- [Biblioteca de siete personajes: SVG, fichas y prompts](assets/characters/README.md)
- [Mapa editorial de las 24 experiencias](docs/character-direction.md)
- [Arquitectura](docs/architecture.md) · [Inventario](docs/assets-inventory.md) · [Roadmap](ROADMAP.md)

La biblioteca distingue componentes existentes de propuestas visuales. El canje privado persistente y las pruebas locales son flujos distintos; no hay compras, reservas ni envío automático. Antes de publicar para uso masivo, revisar las brechas P0 del backlog.
