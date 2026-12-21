import type { MetadataRoute } from "next";

// While the site is in development, ask search engines not to index it (GEN-5).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
