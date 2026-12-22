import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    // Süreli özel sayfalar: /api/cron/redeploy, build'den sonra süresi dolan sayfa var mı diye bakar.
    BUILD_TIME: new Date().toISOString(),
  },
};

export default nextConfig;
