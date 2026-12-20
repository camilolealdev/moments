import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return ["/tarjeta/:path*", "/recuperar/:path*", "/api/cards/:path*"].map(source => ({
      source,
      headers: [
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        { key: "X-Frame-Options", value: "DENY" },
      ],
    }));
  },
  outputFileTracingRoot: __dirname,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
