# Prompt de producción · Nubi

**Referencia obligatoria:** usar [idle.svg](idle.svg) y [deliver.svg](deliver.svg) como guía 2D de la implementación actual. Para cualquier reinterpretación 3D, adjuntar también el Momo maestro aprobado si está disponible; no sustituir ni inventar una referencia ausente.

## Prompt maestro (imagen individual)

Diseña a Nubi, personaje original del universo MOMENTITOS, asociado a calma. Nube lila con manta crema, borde violeta #9983C9 y pequeña luna. Color principal #CBB9EA. Conservar la nube lobulada (no una esfera lisa). El concepto histórico #DED5F0 no coincide con el SVG implementado; usar #CBB9EA hasta aprobar revisión. Estética Bubble Doodle + 3D Cartoon + Rubber Hose + Soft Clay: cuerpo orgánico inflado, manos y pies pequeños redondeados, extremidades flexibles, ojos negros ovalados, rubor rosado y expresión cálida. Arcilla mate, textura artesanal sutil, bordes suaves y luz cálida difusa, sombra de contacto discreta, sin brillo plástico. Personaje único de cuerpo completo en vista tres cuartos, centrado, formato cuadrado 1024 × 1024, margen generoso, fondo crema neutro o transparente para exportación; sin letras ni otros personajes. Mantén silueta, accesorios, proporciones y paleta constantes de referencia a referencia.

## Variaciones (generar por separado)

- Idle: postura tranquila, brazos bajos, sonrisa pequeña.
- Curious: ligera inclinación, mirada atenta, sin deformar el cuerpo.
- Happy: brazos elevados, ojos sonrientes, postura estable.
- Deliver: sostiene un sobre crema con corazón cereza; mirada amable; no implica acción externa.
- Turnaround: frente, perfil y espalda (tres imágenes independientes, misma escala e iluminación).
- Expresiones: sonrisa, curiosidad, alegría, sueño y guiño; solo cambia el rostro.

## Negativos / restricciones

No texto, logos, marcas de terceros, otros personajes, manos humanas, dedos realistas, brazos extra, ojos asimétricos por error, anatomía rota, cambio de especie/silueta, colores neón, brillos metálicos, perspectiva extrema, fondos saturados ni recortes.

## Registro de generación

20/12/2026 · Fuente geométrica local `idle.svg`. Generador determinista [render-clay.mjs](../../../scripts/render-clay.mjs), sin modelo externo ni semilla. Maestro de 720 × 720 y 18 variantes de 480 × 480, con canal alfa. Los archivos de [prompts](prompts/) describen las variantes para futuras iteraciones. La aprobación del diseño base se distingue de la revisión humana del render.
