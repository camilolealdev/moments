# Arquitectura actual

```text
src/lib/experiences.ts  -> registro declarativo y planner
src/lib/links.ts        -> URLs externas sanitizadas
src/store/*             -> estado de draft y redención local
src/components/*        -> catálogo, M01, Momo SVG y escena GSAP
src/app/*               -> composición Next App Router
```

## Adaptación del pseudocódigo

- `RIG` de la referencia se reduce en M01 a estado local de escena: `idle`, `approach`, `revealed`.
- El scroll director completo queda reservado para una fase con múltiples escenas; la vertical usa un timeline GSAP local para no crear una abstracción sin consumidor.
- `paint()` se convierte en composición SVG reutilizable, no CanvasTexture.
- `warmUp`/DPR adaptativo se reemplaza por carga diferida del DOM y `prefers-reduced-motion`.
- La redención se modela como transición local `draft → requested`, nunca como WhatsApp enviado.
