import type { Metadata, Viewport } from "next";
import { siteUrl, pageMetadata } from "@/lib/metadata";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  ...pageMetadata("/", "Momentitos — Hay regalos que no caben en una caja", "24 ideas para regalar tiempo cualquier día del año, desde un café hasta una tarde de juegos. Elige un plan, personaliza tu mensaje y acuerda una fecha con esa persona."),
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/icon-32.png", sizes: "32x32" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = { themeColor: "#fff5e5" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}
