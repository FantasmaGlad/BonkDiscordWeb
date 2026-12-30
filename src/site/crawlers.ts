// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { iso } from "./moment.ts";
import { isListed } from "./page.ts";
import type { Located } from "./site.ts";

export const robots = (root: string): string =>
  `User-agent: *\nAllow: /\n\nSitemap: ${root}/sitemap.xml\n`;

export function sitemap(root: string, site: readonly Located[]): string {
  const addresses = site
    .filter(({ page }) => isListed(page))
    .map(({ path, page }) => {
      const changed = page.changed === undefined ? "" : `<lastmod>${iso(page.changed)}</lastmod>`;
      return `  <url><loc>${root}${path}</loc>${changed}</url>`;
    });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...addresses,
    "</urlset>",
    "",
  ].join("\n");
}
