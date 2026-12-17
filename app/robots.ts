import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  // The separate AWS test copy must not appear in search results.
  return { rules: { userAgent: "*", disallow: "/" } };
}
