# Inventario de recursos

## Entrega · fases 4–14

El [manifiesto](../assets/characters/manifest.json) registra la aprobación de diseño del 20/12/2026 para `momo`, `nubi`, `miga`, `pipo`, `lulu`, `toto` y `lumi`. Los recuentos siguientes se verifican con `npm run assets:check`. La presencia, la calidad del arte y la carga en navegador se registran por separado en la [ficha de release](release-fases-4-14.md).

| Conjunto | Ruta desde la raíz | Cantidad esperada |
|---|---|---|
| Composiciones PNG | `assets/characters/<id>/png/master.png` y 18 variantes en la misma carpeta | 7 × 19 = 133 PNG |
| Composiciones WebP | `assets/characters/<id>/webp/master.webp` y las mismas 18 variantes | 133 WebP |
| Prompts y procedencia | `assets/characters/<id>/`, partiendo del `prompt.md` de cada ficha | Cobertura de las 19 composiciones de cada ID |
| Miniaturas | `public/images/experiences/M01.webp` … `M24.webp` | 24 WebP, M mayúscula y dos dígitos |
| Personajes para la web | `public/images/characters/<id>.webp` y `public/images/characters/<id>.svg` | 7 WebP y 7 SVG, nombres en minúsculas |

Hay que cotejar **133 pares de composición** (266 archivos) y **38 imágenes públicas**. Contar por carpeta y comparar los nombres sin extensión, incluido `master`. Un duplicado en otra carpeta no compensa una variante ausente. Los SVG de poses y los prompts quedan fuera de esas sumas.

Para cada par, identificar referencia, prompt y método de producción, dimensiones, fondo, fecha y resultado de revisión. Anotar modelo y semilla solo si se usaron y se conocen. Contrastar silueta, expresión, accesorios y márgenes a 48, 96 y 180 px. Comprobar que cada miniatura representa el plan correcto y que ninguna imagen contiene datos de una tarjeta privada.

## Render y movimiento

El generador local construye superficies 3D en memoria a partir de los contornos del SVG aprobado. Produce maestros de 720 × 720 y variantes de 480 × 480 con fondo transparente. El directorio `prompts/` describe las 19 composiciones de cada identidad. Se utilizan cuatro vistas (front, profile, back, quarter), ocho expresiones (smile, wink, surprise, joy, sleepy, curious, shy, love) y seis poses (wave, cheer, walk, deliver, hug, think).

Las 24 miniaturas de 800 × 500 usan la escenografía y objetos editables de `assets/experiences/`. Los 42 gestos parametrizados se definen en `src/components/characters/mascotMotion.ts`. La pieza vertical de Remotion parte de `src/remotion/index.tsx` y dura nueve segundos a 30 fps.

## Referencias y recursos previos

| Recurso | Estado | Uso / pendiente |
|---|---|---|
| Momo, Nubi, Pipo y Miga | 4 componentes React existentes | elenco reutilizable, 4 poses y 5 expresiones; fuente de runtime |
| `src/components/MomoSvg.tsx` | adaptador | reutiliza el componente de Momo |
| [Biblioteca de personajes](../assets/characters/README.md) | 7 fichas, 28 SVG estáticos y 7 prompts base | 4 poses por ID, independientes de los SVG públicos |
| `public/images/momentitos-hero.png` | integrado | Momo, Nubi y Pipo. Regenerar junto con la vista social con `node scripts/render-brand.mjs`. Respaldo de Momo en SVG. |
| `public/images/momentitos-characters.png` | referencia visual de cuatro personajes | lámina familiar, no interacción |
| `public/images/momentitos-card-background.png` | integrado | textura decorativa |
| `public/images/og-image.png` | 1200 × 630 | vista previa social genérica |
| Iconos de marca y móvil | favicon SVG y PNG 32, 180, 192 y 512 px, versión adaptable | metadatos y manifiesto web |
| SVG propios en cada escena | presentes en módulos | revisar continuidad, no sustituir automáticamente |
| Fondos y adaptaciones sociales por tarjeta | fuera del recuento de miniaturas | conservar la OG genérica sin datos privados |
| GLB, materiales PBR y rig 3D | opcional, pendiente | fase posterior si aporta valor comprobable |

[Mapa de asignación](character-direction.md) · [Auditoría y backlog](gap-audit-2026-12-18.md). No tratar borradores artísticos como modelos aprobados ni introducir activos de terceros sin verificar derechos.
