# Ficha de release · fases 4–14

**Revisión del 20/12/2026 · Windows, Node 24 y Chromium.** El alcance se define en los [criterios de aceptación](../.speckit/specs/coleccion-visual.md). Los [resultados históricos](verification.md) corresponden a revisiones anteriores.

## Qué comprobar al integrar

1. Identificar la revisión candidata, fecha, entorno y responsable. Comparar las carpetas y los prompts con el [inventario](assets-inventory.md). Revisar los pares por nombre y abrir las composiciones a tamaño real y reducido. El validador del kit solo acredita lo que comprueba su versión.
2. En la candidata integrada, registrar por separado los resultados de `node scripts/check-character-assets.mjs`, `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`. Con esa compilación, ejecutar `npm run test:e2e` en los proyectos `desktop` y `mobile`.
3. Para aislar un fallo de imágenes, usar `npm run test:e2e -- e2e/visual-collection.spec.ts`. Anotar proyecto, paso, ID, recurso esperado y síntoma. Comprobar mayúsculas y extensiones también en un sistema que distinga el uso de mayúsculas.
4. Comparar la vista previa y los dos accesos de prueba con el [mapa de personajes](character-direction.md). Usar datos ficticios. Revisar el texto inicial de cada plan, especialmente M02, y probar que editar el plan conserva la ilustración. Mantener separadas la simulación local y la solicitud persistente.

## Cobertura y límites

| Alcance | Dónde se comprueba |
|---|---|
| Siete identidades, 24 asignaciones y entradas desconocidas | `src/registries/characters.test.ts` |
| Etiquetas de los botones y gráficos decorativos del elenco | `src/components/characters/CharacterCast.test.ts` |
| 24 miniaturas ligadas al enlace de creación, dimensiones naturales, decodificación y encuadre | `e2e/visual-collection.spec.ts` |
| Siete WebP, saludo con Enter y foco, siete SVG tras bloquear los WebP en la vista previa | `e2e/visual-collection.spec.ts`, con movimiento reducido y sin enviar el formulario |
| Salto al catálogo, axe en portada y escenas, desbordamiento del laboratorio | `e2e/accessibility.spec.ts` |
| Filtros, historial, interacciones y simulación local | `e2e/modules.spec.ts`, `e2e/m01.spec.ts` y `e2e/scenes.spec.ts` |
| Permisos, carreras de estado, dos contextos, axe y ancho en el recorrido privado de M01 | `e2e/cards.spec.ts` y `e2e/journey.spec.ts`, con SQLite temporal |

Una imagen decodificable puede contener el dibujo equivocado. La automatización tampoco acredita la escucha con lector de pantalla, el uso en un teléfono físico ni el funcionamiento de Neon.

## Revisión manual de accesibilidad y adaptación

| Escenario | Pasos y resultado esperado |
|---|---|
| Elenco | Con lector de pantalla y teclado, recorrer los siete botones con Tab y activar con Espacio. Cada botón anuncia nombre y acción una vez. El saludo cambia, se oye y conserva el foco visible. Repetir con movimiento reducido. |
| Anchos estrechos | Abrir `/` a 320, 360 y 361 px de ancho. Recorrer de M01 a M24 y revisar los títulos largos de M04 y M16. Texto, miniatura y ambos enlaces caben sin solaparse ni exigir desplazamiento horizontal. Comprobar los extremos de cada fila del elenco al cambiar de columnas. |
| Vista previa | En `/crear/`, alternar M02, M04, M17 y M24 con teclado. Probar una dedicatoria de 500 caracteres y un plan de 1000 con una palabra larga. A 200 % de zoom, volver a editar y confirmar que no se pierden el texto, la selección ni el foco. |
| Móvil físico | En vertical y horizontal, tocar los botones de saludo, abrir la vista previa y volver al editor con el teclado virtual abierto. Comprobar que el sello y la imagen dejan libres los controles y que ninguna acción exige pasar el puntero. |
| Red lenta y fallo total | Desactivar caché, limitar la red y recargar. Comprobar que se reserva espacio y que los botones no se desplazan al cargar. Bloquear una miniatura y ambos formatos del personaje. El título y las acciones siguen disponibles sin reintentos continuos. |
| Comprensión | Seguir el [guion con participantes](pruebas-con-personas.md). Confirmar que distinguen la simulación del regalo y reconocen qué acceso conservar y cuál compartir. |

## Evidencia de la candidata

| Área | Resultado de la verificación local |
|---|---|
| 4–7 · Arte | 7 personajes × 19 variantes en PNG y WebP, 133 prompts, 24 miniaturas y vídeo vertical de 9 s. Se revisaron las hojas de contacto. |
| 8–10 · Experiencias | Registro y gestos probados. M02 conserva la propuesta de plan al crear la tarjeta. La cobertura visual incluye las 24 asignaciones y la alternativa SVG. |
| 11–12 · Accesibilidad | Axe y Chromium en perfiles de escritorio y móvil. Inspección adicional a 360 px. Quedan pendientes las sesiones con personas, teléfonos físicos y lector de pantalla. |
| 13 · Calidad | Pasaron el validador de recursos, ESLint, TypeScript, 223 pruebas unitarias y la compilación de Next.js. |
| 13 · Playwright | 109 de 112 casos pasaron en la primera ejecución. Tras acotar el aviso de M01 y esperar la navegación al recuperar, pasaron los cuatro casos de ambos archivos en escritorio y móvil. |
| 14 · Seguridad | `e2e/security.spec.ts` y `e2e/recovery.spec.ts` cubren permisos, límites, reintentos, revocación, recuperación y borrado. La auditoría de npm informó cero vulnerabilidades. |
| 14 · Neon | Se probó con tablas temporales y se verificaron las columnas de la migración aditiva en Neon. No se usó un entorno de staging independiente. |

Los accesos vencen a los 365 días. La limpieza por lotes depende del tráfico. Para ejecutar la purga sin tráfico se dispone de [SQL de mantenimiento](../db/purge_cards.sql). Antes de revertir a versiones anteriores, comprobar que respetan la caducidad y la revocación. Omitir datos privados de las evidencias públicas.
