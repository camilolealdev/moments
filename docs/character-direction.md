# Dirección de personajes y mapa de colección

Este mapa es una propuesta editorial, no una modificación del comportamiento de la app. El sistema actual usa Momo en todas las previsualizaciones excepto M01 (hero) y alterna Momo/Miga/Nubi/Pipo por índice en la tarjeta privada. Esto rompe continuidad (por ejemplo, M02 tiene Nubi en el laboratorio pero Miga en la tarjeta privada). El siguiente cambio debe usar un registro común por ID en vista previa, tarjeta privada y escena, con Momo como fallback para personajes aún no aprobados.

| ID | Experiencia | Personaje propuesto | Actual en tarjeta privada | Estado de destino |
|---|---|---|---|---|
| M01 | Dos cafés, cero afán | Momo | Momo | disponible en React |
| M02 | Modo avión para tus hombros | Nubi | Miga | disponible en React |
| M03 | Una vuelta a la manzana | Pipo | Nubi | disponible en React |
| M04 | Abrir en caso de necesitar un abrazo | Lulu | Pipo | requiere aprobación / Momo temporal |
| M05 | Desayuno en cámara lenta | Miga | Momo | disponible en React |
| M06 | Un antojito sin motivo | Miga | Miga | disponible en React |
| M07 | La última porción es tuya | Miga | Nubi | disponible en React |
| M08 | Mi cocina, tu plato favorito | Miga | Pipo | disponible en React |
| M09 | Nos vemos en los créditos | Momo | Momo | disponible en React |
| M10 | Oficina temporal al aire libre | Pipo | Miga | disponible en React |
| M11 | Amistad en juego | Lulu | Nubi | requiere aprobación / Momo temporal |
| M12 | Una canción y dos pies izquierdos | Lulu | Pipo | requiere aprobación / Momo temporal |
| M13 | Una llamada sin mirar la hora | Lulu | Momo | requiere aprobación / Momo temporal |
| M14 | Algo que nunca te dije | Momo | Miga | disponible en React |
| M15 | Una banda sonora para ti | Lumi | Nubi | requiere aprobación / Momo temporal |
| M16 | Hoy no tienes que hacerte el fuerte | Nubi | Pipo | disponible en React |
| M17 | Esa tarea que nadie quiere hacer | Toto | Momo | requiere aprobación / Momo temporal |
| M18 | Cómplice de diligencias | Toto | Miga | requiere aprobación / Momo temporal |
| M19 | Te enseño mi pequeño superpoder | Pipo | Nubi | disponible en React |
| M20 | Un par de manos extra | Toto | Pipo | requiere aprobación / Momo temporal |
| M21 | Una foto que todavía no existe | Lumi | Momo | requiere aprobación / Momo temporal |
| M22 | Planta algo para mañana | Pipo | Miga | disponible en React |
| M23 | Tú eliges el plan | Momo | Nubi | disponible en React |
| M24 | No dejemos pasar otro año | Lumi | Pipo | requiere aprobación / Momo temporal |

No todos los módulos requieren una mascota en la escena. Los motivos narrativos se conservan; la propuesta asigna un personaje representativo en la tarjeta. Las escenas que tienen SVG propios (p. ej. Nubi en M02) requieren revisión de silueta y compatibilidad con GSAP antes de migrar. No reemplazar los SVG locales a ciegas.

## Criterios de aceptación de integración (pendiente)

- 24 IDs exactamente una vez en un registro tipado, sin aritmética por índice.
- Vista previa y privado muestran el mismo personaje para el mismo ID; fallback claro durante aprobación.
- M02 muestra Nubi, M03 Pipo, M06 y M07 Miga; no cambiar interacción ni planner.
- Nombres y descripciones accesibles; si decorativo, `aria-hidden` y sin foco.
- Las cuatro poses y cinco expresiones de Character siguen disponibles; GSAP respeta reduced motion.
- Tests de cobertura para 24 IDs, render de tres nuevos personajes y regresión visual por escenas.

Ver [biblioteca](../assets/characters/README.md).
