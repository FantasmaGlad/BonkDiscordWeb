// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { isListed } from "./page.ts";
import type { Located } from "./site.ts";

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

const escaped = (text: string): string =>
  text.replace(/[&<>"']/g, (character) => ENTITIES[character] ?? character);

export const robots = (root: string): string =>
  `User-agent: *\nAllow: /\n\nSitemap: ${root}/sitemap.xml\n`;

export function sitemap(root: string, site: readonly Located[]): string {
  const addresses = site
    .filter(({ page }) => isListed(page))
    .map(({ path }) => `  <url><loc>${escaped(`${root}${path}`)}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...addresses,
    "</urlset>",
    "",
  ].join("\n");
}
