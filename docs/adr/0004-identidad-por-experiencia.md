# 0004 · Identidad visual por experiencia

**Estado** · Adoptada e integrada el 20/12/2026. Verificación automatizada consignada en `docs/release-fases-4-14.md`; revisión humana y staging independiente aún pendientes.

La [auditoría del 18/12](../gap-audit-2026-12-18.md) identificó dos reglas distintas para elegir personaje. La vista previa y la tarjeta privada podían representar un mismo regalo con identidades diferentes.

## Decisión

- El [manifiesto](../../assets/characters/manifest.json) conserva la referencia editorial. El [registro tipado](../../src/registries/characters.ts) resuelve cada ID M01–M24 en la aplicación. Filtrar o reordenar las tarjetas debe conservar la asignación.
- `Mascot` usa la imagen pública WebP del personaje y, si falla, intenta el SVG del mismo ID una vez. El recurso de reserva de Nubi es Nubi. La selección de Momo para un ID desconocido se limita a la representación visual y nunca valida un módulo ni concede acceso.
- La miniatura se identifica por módulo, incluso cuando varias experiencias comparten personaje. Solo se sirven las imágenes de `public/`. Los maestros, variantes y prompts permanecen en `assets/`.
- Las escenas conservan sus SVG y animaciones propios. La lectura y las acciones de la tarjeta funcionan sin animación ni WebGL.

## Consecuencias

La aplicación no necesita almacenar otra clave de personaje en el canje. Un cambio de asignación puede afectar a tarjetas existentes al reabrirlas. Antes de aprobarlo, contrastar el [mapa](../character-direction.md), el manifiesto y el registro. Las pruebas de registro comprueban la asignación y las de navegador comprueban la carga de archivos. La revisión de siluetas y expresiones requiere inspección humana.
