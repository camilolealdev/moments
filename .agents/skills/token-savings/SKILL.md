---
name: token-savings
description: Seleccionar solo las skills relevantes al trabajo actual; evitar cargar el catálogo completo.
---

# token-savings · Momentitos

- Revisar primero `.Codex/.skills-selected.json` y `.agents/ACTIVE-SKILLS.json`; no redescubrir el catálogo en cada tarea.
- Cargar únicamente la skill necesaria para frontend, movimiento, pruebas, accesibilidad o vídeo; las demás permanecen disponibles, no ejecutándose.
- Consultar `AGENTS.md`, el plan y las rutas afectadas antes de ampliar el alcance.
- No confundir una skill disponible con una herramienta instalada o una prueba realizada.
- Al cambiar de dominio, ampliar la selección solo con evidencia real de `package.json` y código.
- Esta selección está aprobada para el proyecto y su validación se ejecuta con `npm run skills:check`.

Fuente y ampliación: https://github.com/camilolealdev/superduperskills/blob/master/skills/token-savings/SKILL.md
