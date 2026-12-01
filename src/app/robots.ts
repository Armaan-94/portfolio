import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

/** The theme routes stay crawlable so their noindex tag can actually be read. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
