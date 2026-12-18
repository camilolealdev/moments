# Arquitectura actual

```text
src/lib/experiences.ts -> catálogo declarativo M01–M24 (Zod)
src/modules/M02–M24   -> escenas, manifests, planners y pruebas
src/lib/gift-plans.ts  -> texto editable de regalo por ID
src/lib/links.ts       -> constructores de búsqueda y URLs autorizadas
src/store/*           -> borradores / simulación local
src/components/*      -> escenas SVG/GSAP, elenco React y fallback
src/app/modulos/      -> laboratorio local, selección y carga bajo demanda
src/app/crear/        -> formulario y vista previa; POST /api/cards/
src/app/tarjeta/      -> accesos privados, roles y estados; POST /api/cards/access/
src/lib/card-server.ts -> validación, claves bearer, transiciones y SQL parametrizado
db/001_cards.sql      -> PostgreSQL Neon; SQLite temporal para pruebas
assets/characters/   -> biblioteca 2D editorial, no runtime
```

La colección local funciona sin WebGL. Su cupón es una simulación y no envía mensajes. El recorrido privado es diferente: crea una tarjeta persistente, separa acceso de remitente y destinatario y registra las transiciones `sent → requested → approved → redeemed` o el cierre por `declined/cancelled`. Una tarjeta se canjea una vez como promesa completa, no por cada unidad del manifiesto. No confirma que ocurrió el encuentro fuera del sistema.

Next.js se ejecuta como servidor, no como exportación estática para producción. La posesión de claves otorga permisos; el servidor guarda huellas, no claves originales, y los textos no están cifrados extremo a extremo. Ver [ADR 0003](adr/0003-tarjetas-privadas.md). Retención, límites, recuperación, staging Neon y otros pendientes se registran en [auditoría](gap-audit-2026-12-18.md).

## Adaptación del pseudocódigo original

- RIG → estado semántico de cada escena y refs/timeline GSAP, no estado React por frame.
- paint() → composición SVG reutilizable; no CanvasTexture.
- preloader/DPR → carga bajo demanda y `prefers-reduced-motion`.
- Three/R3F, GLB, Remotion y audio avanzado quedan opcionales hasta un requisito verificable.
