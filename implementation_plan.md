# Implementation plan — Momentitos MVP

- [x] 1. Especificación, constitución y selección Core.
- [x] 2. Crear contratos y registro de 24 experiencias.
- [x] 3. Crear constructores seguros de URLs y tests.
- [x] 4. Crear estado de personalización y redención simulada.
- [x] 5. Crear escena M01 SVG + GSAP + reduced motion.
- [x] 6. Integrar catálogo, planner y vista previa.
- [x] 7. Ejecutar typecheck, unit, build y E2E.
- [x] 8. Delegar M02–M24: una carpeta aislada por módulo con componente, manifest, CSS y pruebas.
- [x] 9. Integrar manifests M02–M24 y laboratorio seleccionable `/modulos/`.
- [x] 10. Registrar resultados, riesgos de backend y siguiente fase de producto.

## Ampliación de la colección local

- [x] Unificar títulos y estado de las 24 tarjetas con los manifiestos validados.
- [x] Cargar la escena seleccionada por separado y conservar el historial.
- [x] Incorporar filtros, recuperación ante errores, metadatos, personajes SVG, iconos y tarjeta social.
- [x] Automatizar lint, tipos, pruebas, exportación y revisión de accesibilidad en CI.
- [ ] Registrar observaciones de participantes reales según el guion de prueba.

Las pruebas automatizadas y sus límites se documentan en [verificación](docs/verification.md).

## Recorrido privado

- [x] Formulario y vista previa para la colección completa.
- [x] Enlaces distintos para regalar y administrar.
- [x] Solicitud, aprobación y cierre persistentes bajo [los criterios de canje](.speckit/specs/tarjeta-privada.md).
- [x] Pruebas automatizadas de permisos y de dos navegadores.

## Auditoría y biblioteca (18/12/2026)

- [x] Inventariar 24 módulos, recorrido privado y material gráfico.
- [x] Añadir biblioteca de siete identidades, SVG estáticos y prompts; tres identidades en estado propuesta.
- [x] Documentar brechas y mapa editorial de personajes.
- [ ] Aprobar e integrar Lulu/Toto/Lumi, unificar fuentes y asignaciones.
- [ ] Cerrar brechas de lanzamiento y validar staging con Neon y usuarios.

Ver [backlog](docs/gap-audit-2026-12-18.md). Los checks históricos no confirman un nuevo resultado de CI.
