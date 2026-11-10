import { CATEGORIES, getAllPartSlugs } from "@/api/parts";
import { getAllModels } from "@/api/vehicles";
import { SITE_URL, absoluteUrl } from "@/config/site";

// a URL may contain & or other characters that are not valid raw in XML
const escapeXml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

// Only pages worth indexing: not search (noindex), not pagination, not 404s.
export async function buildSitemap(): Promise<string> {
  const slugs = await getAllPartSlugs();
  const models = await getAllModels();
  const paths = [
    "/",
    "/catalog",
    ...CATEGORIES.map((c) => `/catalog/${c.slug}`),
    ...models.map((m) => `/vehicle/${m.make}/${m.model}`),
    ...slugs.map((slug) => `/part/${slug}`),
  ];
  const urls = paths
    .map((p) => `  <url><loc>${escapeXml(absoluteUrl(p))}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

// Do not Disallow /search: a blocked page cannot be read, so its noindex would be ignored.
export function buildRobots(): string {
  return `User-agent: *
Disallow: /admin

Sitemap: ${SITE_URL}/sitemap.xml
`;
}
