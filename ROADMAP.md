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
2. Definir retención de tarjetas y recuperación de acceso.
3. Evaluar cuentas y notificaciones opcionales.
4. Considerar GLB y texturas Soft Clay si una interacción mejora de forma medible con 3D.

## Riesgos controlados

- La creación explícita guarda nombres, plan y dedicatoria en Neon. Ver [control de acceso](docs/adr/0003-tarjetas-privadas.md).
- Google Maps se abre por URL, no confirma disponibilidad de cafeterías.
- Las pruebas de las escenas se guardan localmente. El enlace privado registra un canje personal por tarjeta.
