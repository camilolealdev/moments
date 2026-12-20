# Tarjetas privadas · ampliación del ADR 0003

## Integración

Aplicar `001_cards.sql` si la base está vacía y después `002_card_security.sql` antes de servir el backend nuevo. La segunda migración en PostgreSQL admite repetición. Retirar las instancias con el código anterior al activar la rotación, porque ese código desconoce los nuevos enlaces y la caducidad. No se necesitan extensiones ni secretos adicionales.

Programar `purge_cards.sql` en PostgreSQL cada hora, incluso si no hay tráfico. Este archivo es mantenimiento, se ejecuta por separado. La API rechaza accesos al cumplir 365 días exactos desde `created_at` (también en tarjetas antiguas o cerradas). Cada solicitud JSON procesada limpia hasta 50 filas vencidas por tabla. Sin tráfico ni una tarea externa, el borrado físico de filas vencidas queda pendiente. La retención de copias de seguridad se gestiona por separado.

## Contrato

Todas las rutas aceptan POST JSON sin credenciales en la URL. Las fechas usan ISO 8601 UTC con milisegundos. Cada token y código consta de 64 caracteres hexadecimales minúsculos.

| Ruta | Entrada | Respuesta |
| --- | --- | --- |
| `/api/cards/` | `{ module, sender, recipient, message, plan, idempotencyKey? }` | 201 `{ senderToken, recipientToken, recoveryCode, expiresAt }` |
| `/api/cards/access/` | `{ token, action, proposal? }` con acciones originales | 200 `CardView` con `card.expires_at` |
| `/api/cards/access/` | `{ token, action: "revoke" }` | 200 `CardView` sin `recipientToken` |
| `/api/cards/access/` | `{ token, action: "regenerate" }` | 200 `CardView` con nuevo `recipientToken` |
| `/api/cards/access/` | `{ token, action: "newRecoveryCode" }` | 200 `{ recoveryCode }` |
| `/api/cards/access/` | `{ token, action: "delete" }` | 200 `{ deleted: true }` |
| `/api/cards/recover/` | `{ recoveryCode }` | 200 `{ senderToken, recipientToken?, recoveryCode, expiresAt }` |

Las cuatro acciones nuevas solo aceptan el enlace de gestión. No modifican el estado del canje. El borrado elimina la fila inmediatamente. Revocar invalida el enlace de regalo, regenerar crea uno incluso si el anterior seguía activo. Solo el remitente recibe el enlace de regalo activo en `CardView`. Las vistas nunca devuelven el enlace de gestión ni el código.

Guardar el código aparte. La recuperación lo consume una vez y sustituye los dos enlaces y el código. Si el regalo estaba revocado seguirá así hasta regenerarlo. Volver a compartir el enlace activo después de la recuperación. `newRecoveryCode` invalida el código anterior y sirve también para tarjetas antiguas. Si se pierde la respuesta de recuperación antes de guardar los accesos nuevos, no se puede repetir con el código antiguo. No hay verificación de identidad.

Crear una clave privada con `crypto.randomUUID()` o 32 bytes aleatorios en hex minúsculo por intento lógico. Repetir la misma solicitud con esa clave durante un máximo de 24 horas tras un fallo de red. Descartarla al recibir la respuesta. No incluir en trazas, analíticas ni enlaces. Sin clave, cada solicitud crea una tarjeta. Con clave, solo la reserva ganadora inserta y la respuesta puede reconstruirse combinando clave y nonce mediante HMAC con propósitos separados. Mismos campos normalizados y credenciales intactas devuelven 201 incluso en reintentos concurrentes. Si cambian los datos o credenciales, o se elimina la tarjeta dentro de la ventana, devuelve 409. La clave sigue ocupada mientras la tarjeta exista, incluso al vencer el plazo de reintento. No reutilizarla.

Los errores son `{ error: string }`. Datos inválidos dan 400, rol incorrecto 403, acceso desconocido, revocado o vencido 404, conflicto 409, exceso 429 con `Retry-After` en segundos y almacenamiento no disponible 503. Se mantienen 413 y 415.

## Almacenamiento y criterios de aceptación

- `momentitos_cards` añade tres columnas de texto anulables. `guest_nonce` nulo conserva la derivación original, vacío representa revocación y cualquier nonce nuevo cambia el enlace. `recovery_hash` y `creation_hash` son huellas únicas. Cada transición comprueba hashes, fecha y estado previo al escribir.
- `momentitos_creations(key_hash text primary key, nonce text, expires_at text)` reserva la creación durante 24 h aun después del borrado. No contiene nombres, texto de la tarjeta ni credenciales en claro.
- `momentitos_rate_limits(bucket_hash text primary key, hits integer, expires_at text)` usa ventanas de un minuto UTC. Máximos por origen de 10 creaciones, 5 recuperaciones, 120 vistas y 30 cambios. En Vercel se usa [x-vercel-forwarded-for](https://vercel.com/docs/headers/request-headers#x-vercel-forwarded-for). Sin ese entorno o sin IP válida se comparte una cuota. Se almacena una huella por minuto y operación. No registrar cuerpos de petición ni respuesta.
- `e2e/security.spec.ts` cubre reintentos, permisos, rotación, recuperación única, compatibilidad, borrado, cuotas y caducidad. El servidor local usa una ruta temporal absoluta en `MOMENTITOS_TEST_DB`. Omite cuotas salvo con `MOMENTITOS_TEST_RATE_LIMIT=1`. La prueba de límites usa su propio fichero y reloj. Validar también las carreras en PostgreSQL de staging antes de publicar.
