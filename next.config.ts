import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    // Süreli özel sayfalar: /api/cron/redeploy, build'den sonra süresi dolan sayfa var mı diye bakar.
    BUILD_TIME: new Date().toISOString(),
  },
  async headers() {
    return [
      {
        // Application pages: never indexed, and their address is not passed on to linked sites.
        source: "/for/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
};

export default nextConfig;
