import Link from "next/link";

export default function Privacy() {
  return <main style={{ maxWidth: 670, padding: "60px 24px", margin: "auto", lineHeight: 1.65 }}>
    <Link className="wordmark" href="/">momenti<span>tos</span></Link>
    <h1>Tu tarjeta y tus datos</h1>
    <p>Al crear una tarjeta guardamos en Neon los nombres, la dedicatoria, el plan y las fechas del canje. También guardamos la propuesta de quien recibe si decide escribirla. Vercel aloja la aplicación. Evita datos de salud, direcciones privadas y otra información sensible.</p>
    <h2>Quién puede verla</h2>
    <p>Quien tenga el enlace de regalo puede leer la tarjeta y responder. Quien tenga tu acceso personal puede gestionarla y eliminarla. El servicio procesa el texto y sus administradores pueden consultarlo. No hay cifrado de extremo a extremo.</p>
    <h2>Cómo retirar el acceso</h2>
    <p>Abre tu acceso personal y busca «Privacidad y acceso». Puedes revocar el enlace de regalo, renovarlo o eliminar la tarjeta para ambas personas. Esto no borra las copias que alguien haya hecho. Cancelar la invitación conserva el historial.</p>
    <p>Guarda el código de recuperación por separado. Al usarlo se reemplazan los accesos anteriores. Si pierdes el código y tu enlace de administración, no podemos verificar que la tarjeta es tuya.</p>
    <h2>Cuánto tiempo se guarda</h2>
    <p>El acceso vence a los 365 días de la creación. El servicio limpia las tarjetas caducadas en lotes al recibir tráfico. La protección contra duplicados conserva una referencia técnica hasta 24 horas. Para limitar solicitudes usamos contadores por minuto con un identificador derivado de la dirección de red.</p>
    <p>Los borradores de las escenas pueden permanecer en el navegador. Si compartes el dispositivo, borra los datos del sitio y el historial después de guardar tus accesos en un lugar seguro.</p>
    <Link className="text-link" href="/recuperar/">Recuperar tarjeta</Link>
  </main>;
}
