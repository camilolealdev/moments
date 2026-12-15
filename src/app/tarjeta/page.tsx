import type { Metadata } from "next";
import Link from "next/link";
import { PrivateCard } from "./PrivateCard";

export const metadata: Metadata = {
  title: "Tu tarjeta privada · Momentitos",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function Page() {
  return <main>
    <nav className="top-nav" aria-label="Navegación principal">
      <Link className="wordmark" href="/">momenti<span>tos</span></Link>
      <Link className="top-nav__cta" href="/crear/">Crear otra tarjeta</Link>
    </nav>
    <PrivateCard />
  </main>;
}
