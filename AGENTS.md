# Momentitos — agente operativo

## Objetivo activo

Construir Momentitos: 24 tarjetas digitales interactivas y redimibles para regalar tiempo cualquier día del año. La colección tiene 24 escenas de demo local y un recorrido privado persistente M01–M24.

## Core activado

El proyecto selecciona skills de SuperDuperSkills con el manifiesto `.agents/ACTIVE-SKILLS.json`. Las **11 skills repo-locales verificables** están en `.agents/skills/*/SKILL.md` y su selección acotada en `.Codex/.skills-selected.json`. El listado Core histórico no significa que las 30+ skills estén instaladas o cargadas. Usar `token-savings`, `token-efficiency` y `tokensaver` para reducir lecturas; `gsap` y `motion-design` para el elenco; `remotion` solo para el vídeo; `a11y-audit`, `vitest` y `playwright` para los gates correspondientes. Orden: especificar → solución mínima → implementar → verificar. El clon `.superduperskills-source/` es solo referencia, no runtime.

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
npm run skills:check
npm run typecheck
npm test
npm run build
npm run test:e2e
```

## Fases

Consultar `ROADMAP.md`, `.speckit/` y `implementation_plan.md`. Al añadir una feature, actualizar criterios de aceptación y ADR si cambia una decisión arquitectónica.

## Continuidad visual

Consultar [biblioteca de personajes](assets/characters/README.md) y [auditoría de brechas](docs/gap-audit-2026-12-18.md). El manifiesto registra las siete identidades aprobadas el 20/12. Momo/Nubi/Miga/Pipo tienen componente React original; Lulu/Toto/Lumi se integran mediante recursos públicos y registro tipado. No cambiar las identidades sin nueva revisión. Ejecutar `node scripts/check-character-assets.mjs` al editar el kit.

## Cierre de tareas

No marcar como verificados los trabajos que requieran participantes, lector de pantalla, dispositivos físicos, backup restaurado o staging Neon independiente. Registrar evidencia y estado por separado en `docs/cierre-2026-12-22.md`.
