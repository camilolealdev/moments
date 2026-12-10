import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Momentitos — Hay regalos que no caben en una caja",
  description: "Tarjetas digitales con experiencias para compartir durante 2027.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
