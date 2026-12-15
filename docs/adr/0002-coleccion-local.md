# 0002 · Catálogo estático y escenas bajo demanda

La portada y el laboratorio obtenían títulos y estados de dos fuentes distintas. El laboratorio también importaba todas las escenas al iniciar. Se valida el catálogo con Zod durante la exportación de Next y se pasan solo los campos de presentación a los componentes cliente. La guía completa viaja con el módulo que la usa.

El selector permite únicamente los IDs del catálogo. Cada escena se importa por separado y se desmonta al cambiar la elección. Un límite de errores conserva el selector si falla la carga. M01 y M09 usan su propio formulario. En M09 se guardan los nombres, la película, la modalidad y la dedicatoria, sin la ciudad de búsqueda. Las demás escenas comparten una barra que guarda la dedicatoria local.

El estado `ready` se refiere a la demo interactiva en el dispositivo. Las sesiones con participantes y el canje real son hitos separados. Se conserva SVG como base mientras ninguna interacción requiera 3D. Los iconos y el manifiesto no habilitan uso sin conexión.
