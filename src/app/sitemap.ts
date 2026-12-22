import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Update a date when that page's content changes. Bing uses it to decide what
  // to recrawl.
  return [
    {
      url: SITE_URL,
      lastModified: "2026-12-22",
    },
    {
      url: `${SITE_URL}/rules`,
      lastModified: "2026-12-22",
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: "2026-10-11",
    },
  ];
}
