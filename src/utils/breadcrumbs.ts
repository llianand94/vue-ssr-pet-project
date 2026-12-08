import { absoluteUrl } from "@/config/site";

export interface Crumb {
  name: string;
  to: string; // path, e.g. "/catalog/filters"
}

// schema.org BreadcrumbList; "<" is escaped so the JSON cannot close the <script> tag
export function breadcrumbJsonLd(items: Crumb[]): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.to),
    })),
  }).replace(/</g, "\\u003c");
}
