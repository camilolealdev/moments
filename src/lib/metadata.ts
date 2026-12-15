import type { Metadata } from "next";

export const siteUrl = new URL("https://momentitos-green.vercel.app");

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const image = {
    url: new URL("/images/og-image.png", siteUrl).href,
    width: 1200,
    height: 630,
    alt: "Momentitos. 24 planes para regalar tiempo en compañía de Momo.",
  };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title, description, type: "website", siteName: "Momentitos", locale: "es_CO",
      url: path, images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
