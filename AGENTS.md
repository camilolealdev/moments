# Momentitos — agente operativo

## Objetivo activo

Construir Momentitos: 24 tarjetas navideñas digitales interactivas y redimibles. La vertical ejecutable actual es `M01 — Dos cafés, cero afán`.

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
- El estado de redención M01 es una simulación explícita hasta integrar backend.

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
