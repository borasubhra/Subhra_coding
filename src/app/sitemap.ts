import type { MetadataRoute } from "next";
import { TOOLS } from "@/lib/registry";
import { PAIRS } from "@/lib/conversions";
import { UNIT_PAIRS } from "@/lib/units";
import { NAV_GROUPS } from "@/lib/nav";
import { GUIDES } from "@/lib/guides";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/all-tools/`, priority: 0.9 },
    ...NAV_GROUPS.map((g) => ({
      url: `${SITE_URL}/${g.slug}/`,
      priority: 0.9,
    })),
    { url: `${SITE_URL}/guides/`, priority: 0.8 },
    ...GUIDES.map((g) => ({
      url: `${SITE_URL}/guides/${g.slug}/`,
      lastModified: g.updated,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/about/`, priority: 0.5 },
    ...TOOLS.map((t) => ({
      url: `${SITE_URL}/tools/${t.slug}/`,
      priority: 0.8,
    })),
    ...PAIRS.map((x) => ({
      url: `${SITE_URL}/convert/${x.slug}/`,
      priority: 0.7,
    })),
    ...UNIT_PAIRS.map((x) => ({
      url: `${SITE_URL}/unit/${x.slug}/`,
      priority: 0.6,
    })),
  ];
}
