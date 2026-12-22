---
name: token-efficiency
description: Disciplina constante para minimizar lecturas redundantes y gasto en tokens sin perder verificaciones.
---

# token-efficiency · Momentitos

- Leer archivos por ruta y fragmento, no árboles completos; conservar conclusiones y referencias entre pasos.
- Agrupar lecturas independientes; hacer escrituras de rutas coincidentes en serie.
- Priorizar una solución existente, luego nativa, luego dependencia instalada; no instalar herramientas innecesarias.
- Reportar solo el resultado y los gates ejecutados; nunca comprimir errores, seguridad ni criterios de aceptación.
- Mantener un resumen breve de los archivos cambiados, pruebas y límites, sin copiar los logs completos.

Fuente y ampliación: https://github.com/camilolealdev/superduperskills/blob/master/skills/token-efficiency/SKILL.md
