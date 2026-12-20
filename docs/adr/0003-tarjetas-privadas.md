# 0003 · Canje personal persistente

> Actualización del 20/12/2026. El [contrato de seguridad](../../db/card-security.md) sustituye las limitaciones originales de recuperación, revocación, cuotas y retención descritas a continuación.

Sustituimos la exportación estática por el servidor de Next.js para poder procesar la creación y el canje. Las escenas y borradores locales son independientes. El envío solo se inicia al crear una tarjeta y compartir su enlace.

Usamos Neon PostgreSQL desde las rutas de servidor y SQL parametrizado para una tabla. Se conserva el estado y las fechas de creación, solicitud, aprobación y cierre. Una actualización condicional identifica la tarjeta y exige el estado anterior. El primer cambio gana. SQLite temporal permite repetir las pruebas en CI sin conectar a producción.

La gestión se autoriza mediante posesión de una clave aleatoria de 256 bits. Se deriva una segunda clave para compartir utilizando SHA-256 con separación de dominio. La tabla guarda solo las huellas de ambas claves. El navegador las recibe en el fragmento de la URL y las presenta por POST. Los datos personales quedan en la base de datos y son accesibles para el administrador de esta. No hay cifrado de extremo a extremo.

La posesión basta para ejercer el rol. Quien reenvíe su enlace cede esos permisos. No hay recuperación por correo, verificación de identidad ni avisos automáticos. Las partes consultan su enlace y confirman el cumplimiento personal. No se compran entradas ni se tramitan pagos. Las tarjetas cerradas mantienen su historial. Una política de retención, límites de tráfico y recuperación de cuentas quedan para una fase posterior.
