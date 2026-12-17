import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  async redirects() {
    return [{ source: "/dc/washington", destination: "/district-of-columbia/washington", permanent: true }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: [{key:"X-Robots-Tag", value:"noindex, nofollow"}] },
      { source: "/auth/:path*", headers: [{key:"Cache-Control", value:"private, no-store"}] },
      { source: "/protected/:path*", headers: [{key:"Cache-Control", value:"private, no-store"}] },
      { source: "/api/:path*", headers: [{key:"Cache-Control", value:"private, no-store"}] },
    ];
  },
};
export default nextConfig;
