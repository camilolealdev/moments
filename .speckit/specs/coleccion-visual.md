# Colección visual M01–M24 · fases 4–14

La portada, el sello del regalo, los metadatos y el vídeo deben funcionar todo el año. Las ideas de dedicatoria son opcionales y editables. Comprobar con `e2e/journey.spec.ts` que una frase personalizada llega al destinatario sin añadir una ocasión predeterminada.

Quien elige un plan debe reconocerlo al personalizarlo y al abrir el regalo, incluso si las imágenes tardan o fallan. Estos criterios complementan la [colección local](coleccion-local.md) y las [tarjetas privadas](tarjeta-privada.md). La numeración organiza la revisión de este sprint y es independiente de los pasos del MVP.

| Fase | Criterio de aceptación | Cómo comprobarlo |
|---|---|---|
| 4 · Identidad | El manifiesto identifica a Momo, Nubi, Miga, Pipo, Lulu, Toto y Lumi con ID único, rol y aprobación de diseño. | Contrastar las siete entradas con las fichas. Registrar por separado la revisión del arte producido. |
| 5 · Composiciones | Cada ID tiene un maestro y 18 variantes en PNG y WebP. Los nombres base coinciden entre formatos y cada composición se puede asociar a su prompt. | Comparar conjuntos de nombres por ID según el [inventario](../../docs/assets-inventory.md). Revisar dimensiones, transparencia, recortes y correspondencia visual. |
| 6 · Personajes públicos | El navegador decodifica las dos versiones de cada identidad desde `/images/characters/<id>.webp` y `.svg`, con ID en minúsculas. | Comprobar los 14 recursos, incluidos los que el navegador no elija por defecto. |
| 7 · Miniaturas | Cada tarjeta del catálogo muestra el WebP de su propio ID, de `M01.webp` a `M24.webp`. | Recorrer las tarjetas hasta activar la carga diferida. Deben tener dimensiones naturales positivas y corresponder al plan enlazado. |
| 8 · Registro | `src/registries/characters.ts` resuelve exactamente los 24 IDs según el [mapa editorial](../../docs/character-direction.md). | Comparar por ID, sin depender del orden de filtrado. Detectar faltantes, duplicados o sustituciones por Momo. |
| 9 · Mascot | Al cambiar de plan, la vista previa y los dos accesos privados representan al mismo personaje asignado. | Comparar las tres vistas con el mapa. Conservar las escenas con arte propio y sus interacciones. |
| 10 · Promesa | Título, duración, materiales y alternativas del plan inicial son coherentes entre catálogo, laboratorio y regalo. | Revisar los 24 planes antes de editar. En M02, resolver la discrepancia de 20 y 10 minutos o identificar explícitamente la versión breve. |
| 11 · Accesibilidad | Las imágenes decorativas no se anuncian ni reciben foco. Cada imagen informativa tiene un nombre útil. | Cambiar la selección con teclado y lector de pantalla. Mantener foco, texto y acciones con movimiento reducido y sin WebGL. |
| 12 · Adaptación | La carga, el cambio de personaje y el fallo de imagen conservan el contenido y los controles utilizables. | Revisar móvil y escritorio, zoom, red lenta y recursos bloqueados según el [guion de release](../../docs/release-fases-4-14.md). |
| 13 · Regresión | El laboratorio conserva la simulación explícita. El canje privado mantiene roles y persistencia. | Ejecutar la suite existente y la nueva en la misma revisión. Registrar por separado las pruebas de Neon y las sesiones con personas. |
| 14 · Decisión de publicación | La revisión candidata tiene resultados trazables, incidencias abiertas y decisión explícita del responsable. | Adjuntar evidencia sin secretos y revisar los bloqueos de la [auditoría](../../docs/gap-audit-2026-12-18.md). Una fase sin evidencia sigue pendiente. |
