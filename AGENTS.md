# Momentitos — agente operativo

## Objetivo activo

Construir Momentitos: 24 tarjetas digitales interactivas y redimibles para regalar tiempo cualquier día del año. La colección tiene 24 escenas de demo local y un recorrido privado persistente M01–M24.

## Core activado

El proyecto usa el protocolo Core de SuperDuperSkills documentado en `.agents/ACTIVE-SKILLS.json`. Orden operativo: especificar → elegir la solución mínima → implementar → verificar con evidencia. El clon `.superduperskills-source/` solo es referencia de auditoría y no forma parte de la aplicación.

## Reglas no negociables

- TypeScript estricto y componentes React reutilizables.
- Mobile-first; la experiencia funciona sin WebGL.
- Animación controlada por GSAP sobre refs/DOM; no actualizar transformaciones a 60 FPS con `setState`.
- Validar datos en límites de confianza. No inventar disponibilidad, precios ni negocios.
- URLs externas solo mediante constructores allowlisted y `encodeURIComponent`.
- No guardar secretos. No desplegar ni enviar mensajes externos sin autorización.
- Una feature no está terminada sin test automatizado o evidencia manual reproducible.
- Los cupones del laboratorio son simulaciones explícitas; el recorrido privado usa backend y roles. No confundirlos ni enviar mensajes automáticamente.

## Comandos

```bash
npm install
npm run typecheck
npm test
npm run build
npm run test:e2e
```

## Fases

Consultar `ROADMAP.md`, `.speckit/` y `implementation_plan.md`. Al añadir una feature, actualizar criterios de aceptación y ADR si cambia una decisión arquitectónica.

## Continuidad visual

Consultar [biblioteca de personajes](assets/characters/README.md) y [auditoría de brechas](docs/gap-audit-2026-12-18.md). Los SVG editoriales de los cuatro personajes existentes derivan del runtime; Lulu/Toto/Lumi son propuestas no aprobadas. No integrar automáticamente ni cambiar la identidad visual sin validar. Ejecutar `node scripts/check-character-assets.mjs` al editar el kit.
