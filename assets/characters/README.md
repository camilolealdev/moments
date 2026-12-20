# Biblioteca visual · Momentitos

El [manifiesto](manifest.json) recoge los siete diseños aprobados el 20 de diciembre de 2026. Sus 28 SVG originales se conservan. El catálogo, el creador y la vista privada utilizan el [registro compartido](../../src/registries/characters.ts).

| Personaje | Maestro | Vistas y poses |
|---|---|---|
| [Momo](momo/README.md) | <img src="momo/webp/master.webp" width="112" alt="momo"> | [PNG](momo/png/) · [WebP](momo/webp/) · [Prompts](momo/prompts/) |
| [Nubi](nubi/README.md) | <img src="nubi/webp/master.webp" width="112" alt="nubi"> | [PNG](nubi/png/) · [WebP](nubi/webp/) · [Prompts](nubi/prompts/) |
| [Miga](miga/README.md) | <img src="miga/webp/master.webp" width="112" alt="miga"> | [PNG](miga/png/) · [WebP](miga/webp/) · [Prompts](miga/prompts/) |
| [Pipo](pipo/README.md) | <img src="pipo/webp/master.webp" width="112" alt="pipo"> | [PNG](pipo/png/) · [WebP](pipo/webp/) · [Prompts](pipo/prompts/) |
| [Lulu](lulu/README.md) | <img src="lulu/webp/master.webp" width="112" alt="lulu"> | [PNG](lulu/png/) · [WebP](lulu/webp/) · [Prompts](lulu/prompts/) |
| [Toto](toto/README.md) | <img src="toto/webp/master.webp" width="112" alt="toto"> | [PNG](toto/png/) · [WebP](toto/webp/) · [Prompts](toto/prompts/) |
| [Lumi](lumi/README.md) | <img src="lumi/webp/master.webp" width="112" alt="lumi"> | [PNG](lumi/png/) · [WebP](lumi/webp/) · [Prompts](lumi/prompts/) |

## Producción reproducible

El generador construye superficies curvas a partir de la silueta Bézier de cada SVG, añade ojos, accesorios y extremidades en tres dimensiones y calcula luz y oclusión por píxel. El resultado se distribuye como imágenes transparentes. Los datos de geometría se calculan al renderizar y no requieren WebGL en el navegador.

Ejecuta `npm run assets:characters`, `npm run assets:thumbnails` y `npm run assets:check` desde la raíz. Cada carpeta incluye un maestro, cuatro vistas, ocho expresiones y seis poses. El [motor de movimiento](../../src/components/characters/mascotMotion.ts) define seis gestos ajustados a cada personaje. La [composición vertical](../../src/remotion/index.tsx) se renderiza con `npm run video`.
