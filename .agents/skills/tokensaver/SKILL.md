---
name: tokensaver
description: Reducir contexto residual con checkpoints de tareas y poda de salidas redundantes.
---

# tokensaver · Momentitos

- Optimizar tokens por tarea resuelta, no por mensaje; conservar siempre intención, rutas, decisiones, errores y pruebas.
- Al cerrar cada sub-tarea, actualizar el checkpoint: hecho, pendiente, comprobación y bloqueo.
- No volver a pedir ni leer información ya verificada en la sesión.
- Conservar la prueba original como referencia de GitHub Actions, sin declarar pruebas no ejecutadas.
- No asumir acceso a la ventana de contexto del modelo ni afirmar porcentajes exactos de ahorro.

Fuente y ampliación: https://github.com/camilolealdev/superduperskills/blob/master/skills/tokensaver/SKILL.md
