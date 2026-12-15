import Link from "next/link";

export default function NotFound() {
  return (
    <main className="catalog-section">
      <p className="eyebrow">Momentitos · 404</p>
      <h1>No encontramos esta página</h1>
      <p>Revisa el enlace o busca tu tarjeta en la colección.</p>
      <Link className="text-link" href="/#catalogo">Volver a la colección</Link>
    </main>
  );
}
