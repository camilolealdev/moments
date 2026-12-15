# Especificación — M01 Dos cafés, cero afán

## Objetivo

Permitir que una persona configure una tarjeta con remitente, destinatario, dedicatoria y ciudad; vea una escena SVG animada de dos tazas; consulte un planner práctico; y simule la solicitud de redención de dos cafés sin afirmar que existe un backend.

## Historias

- Como remitente, quiero personalizar nombres y dedicatoria para que el regalo sea mío.
- Como destinatario, quiero entender qué incluye el plan y cómo redimirlo.
- Como usuario con reducción de movimiento, quiero revelar el cupón sin animación obligatoria.
- Como usuario móvil, quiero que el catálogo y la tarjeta sean utilizables sin overflow horizontal.

## Criterios de aceptación

1. El catálogo muestra 24 IDs estables y las 24 experiencias están disponibles para la demo local según [la ampliación del catálogo](coleccion-local.md).
2. Dado el formulario, cuando se escriben remitente, destinatario y dedicatoria, la vista previa refleja los valores.
3. Dado M01, cuando se pulsa `Revelar el momentito`, las tazas se acercan y aparece un vapor con forma de corazón; con reduced motion se revela inmediatamente.
4. Dado el cupón, cuando se pulsa `Solicitar redención`, la interfaz muestra `simulación local` y no llama a un proveedor externo.
5. Dado una ciudad, el enlace de cafeterías usa una búsqueda URL-encoded de Google Maps.
6. La suite unitaria valida el registro y los constructores de URL; Playwright valida la interacción principal en desktop y móvil.

## Fuera de alcance

Checkout, cuentas, tokens privados reales, WhatsApp automático, Neon/Drizzle, modelo GLB de Momo y generación Remotion real.
