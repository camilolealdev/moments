# Roadmap

## Hecho en esta iteración

- Fundamentos Next/React/TypeScript.
- Registro declarativo de 24 tarjetas.
- M01 funcional con personalización, escena SVG, planner, links seguros y redención simulada.
- M02–M24 construidos por agentes aislados, cada uno con escena React, personajes SVG, animación/reduced-motion, planner, consentimiento, manifest y pruebas Vitest.
- Registro de manifests de M02–M24 y laboratorio local `/modulos/` para seleccionar y probar las 24 experiencias.
- Colección de 24 tarjetas disponibles para la demo local, filtros interactivos, escenas bajo demanda, navegación recuperable y una guía por tarjeta.
- Momo, Nubi, Pipo y Miga en SVG, iconos móviles y vista previa social.
- Integración continua de lint, tipos, Vitest, exportación y Playwright para móvil y escritorio. Ver [evidencia](docs/verification.md).

## Próximo

1. Realizar [sesiones con personas voluntarias](docs/pruebas-con-personas.md) y validar la comprensión de la simulación. `ready` indica disponibilidad para la demo local.
2. Backend de tarjetas privadas y redenciones transaccionales.
3. Neon + Drizzle, autenticación del remitente y auditoría de redenciones.
4. Considerar GLB y texturas Soft Clay si una interacción mejora de forma medible con 3D.

## Riesgos controlados

- Los nombres y dedicatorias son datos de usuario: falta persistencia segura.
- Google Maps se abre por URL, no confirma disponibilidad de cafeterías.
- El cupón actual es una simulación local y no debe venderse como redención real.
