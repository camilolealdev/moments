# Verificación — colección Momentitos

## Revisión estática del 18 de diciembre de 2026

Se inspeccionó el código de `main` en `ce2be9426754f30d58212313c4e3a6ad4a137389`: 24 manifiestos `ready`, pruebas de módulos y flujo persistente con dos roles. Los registros de exportación estática y estados `planned` de abajo corresponden a fases históricas y no al estado actual. El proyecto usa Next.js servidor y SQLite temporal para E2E; no se verificó Neon de producción en esta revisión. Para reproducir una verificación nueva, usar los comandos de README. El kit visual pasó `node scripts/check-character-assets.mjs` (7 personajes, 28 SVG, fichas y prompts), parseo XML de los 28 archivos, comprobación de 24 IDs únicos en el mapa y renderizado local de las 28 poses con Inkscape para inspección visual. No sustituye las pruebas funcionales ni la aprobación artística.


## Colección local del 14 de diciembre de 2026

La exportación estática incluye la portada, el selector, la página 404, el mapa y las reglas de rastreo. Cada tarjeta se carga bajo demanda. Al sumar los archivos iniciales de la ruta y el layout en `.next/app-build-manifest.json`, sin duplicados y comprimiendo cada archivo con gzip, el JavaScript del laboratorio bajó de 277 904 a unos 113 400 bytes y el CSS de 44 781 a unos 5 750 bytes. La escena que elige la persona se descarga por separado.

Para reproducir la revisión en Node 24, ejecutar `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npx playwright install chromium` y `npm run test:e2e`. El servidor de pruebas usa el puerto 4173 y se cierra en el mismo proceso.

Playwright comprueba una interacción por escena, guardado local, historial, recuperación de enlaces, metadatos y accesibilidad automatizada en Chromium de escritorio y con emulación móvil. Los análisis de axe revisan el estado inicial de cada escena. Quedan pendientes las [pruebas con participantes](pruebas-con-personas.md), lector de pantalla y dispositivos físicos.

## Registro histórico del 10 de diciembre de 2026

| Gate | Resultado |
|---|---|
| `npm run typecheck` | PASS |
| `npm test -- src/modules` | PASS — 24 archivos, 108 tests |
| `npm run build` | PASS — export estático `/` y `/modulos/` |
| `npm run test:e2e -- --workers=1` | PASS funcional — 3 casos ejecutados (desktop M01, desktop laboratorio, mobile M01) y 1 omitido (laboratorio mobile) |

Notas:

- Playwright requiere Chromium local (`PLAYWRIGHT_BROWSERS_PATH=0`); el navegador no se versiona.
- El runner deja el servidor auxiliar abierto ocasionalmente en este entorno Windows; los casos reportan sus resultados antes de detenerlo manualmente.
- `npm audit --omit=dev --audit-level=high` mantiene 1 vulnerabilidad alta y 1 moderada en dependencias transitivas; el arreglo automático requiere un salto mayor de Next y queda pendiente de decisión.
- Build conserva warnings de Autoprefixer sobre `align-items: start/end`; no bloquean el export, pero conviene normalizarlos en el siguiente polish de CSS.
- M02–M24 tienen escena, interacción, planner, fallback accesible y pruebas, pero permanecen `planned`: no hay backend, reservas, pagos, envíos ni redención real.
