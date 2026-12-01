import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

/** One entry: the other themes show the same content and are marked noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl }];
}
