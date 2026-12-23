import type { MetadataRoute } from "next";

// Search engines may visit the site (GEN-5). Without logging in they see only the login screen.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}
