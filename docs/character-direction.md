# Dirección de personajes y mapa de colección

El [manifiesto](../assets/characters/manifest.json) registra siete diseños aprobados el 20/12/2026. Las columnas de referencia del 18/12 documentan el punto de partida de la [auditoría](gap-audit-2026-12-18.md). Para revisar la integración, comparar el personaje objetivo con la vista previa y los dos accesos privados. Por ejemplo, M02 debe mostrar a Nubi incluso si cambia el orden del catálogo.

| ID | Experiencia | Personaje objetivo | Privada al 18/12 | Situación al 18/12 |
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

La asignación corresponde a la tarjeta. Las escenas pueden conservar sus propios motivos narrativos. Antes de migrar un SVG local como Nubi en M02, revisar su silueta y la compatibilidad con GSAP.

## Criterios de aceptación de integración

- Cada ID aparece una vez en `src/registries/characters.ts`. La selección de `Mascot` depende del ID, nunca de la posición.
- Vista previa y privado conservan el mismo personaje. Si falla la imagen, el título, el plan y las acciones permanecen disponibles.
- M02 muestra Nubi, M03 Pipo, M06 y M07 Miga; no cambiar interacción ni planner.
- Nombres y descripciones accesibles; si decorativo, `aria-hidden` y sin foco.
- Las cuatro poses y cinco expresiones de Character siguen disponibles; GSAP respeta reduced motion.
- Tests de cobertura para 24 IDs, render de tres nuevos personajes y regresión visual por escenas.

Ver [biblioteca](../assets/characters/README.md) y [criterios del sprint](../.speckit/specs/coleccion-visual.md).
