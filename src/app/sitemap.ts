import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/modulos/", "/crear/"].map((path) => ({ url: new URL(path, siteUrl).href }));
}
