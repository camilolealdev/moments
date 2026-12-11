# Roadmap

## Hecho en esta iteración

- Fundamentos Next/React/TypeScript.
- Registro declarativo de 24 tarjetas.
- M01 funcional con personalización, escena SVG, planner, links seguros y redención simulada.
- M02–M24 construidos por agentes aislados, cada uno con escena React, personajes SVG, animación/reduced-motion, planner, consentimiento, manifest y pruebas Vitest.
- Registro de manifests de M02–M24 y laboratorio local `/modulos/` para seleccionar y probar las 24 experiencias.
- Verificación automatizada: typecheck limpio, 24 archivos de módulo y 108 tests pasando, build estático exitoso.

## Próximo

1. Convertir módulos prioritarios de `planned` a `ready` después de pruebas de usuario y definición de redención.
2. Backend de tarjetas privadas y redenciones transaccionales.
3. Carga dinámica del laboratorio para reducir el primer bundle de la ruta `/modulos/`.
4. Assets vectoriales/GLB definitivos de Momo y amigos; Rive/Three cuando aporten valor medible.
5. Neon + Drizzle, autenticación del remitente y auditoría de redenciones.

## Riesgos controlados

- Los nombres y dedicatorias son datos de usuario: falta persistencia segura.
- Google Maps se abre por URL, no confirma disponibilidad de cafeterías.
- El cupón actual es una simulación local y no debe venderse como redención real.
