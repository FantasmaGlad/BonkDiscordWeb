// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { type Language, prefixOf } from "../texts/languages.ts";
import { BONK } from "./links.ts";
import { unmarked } from "./marked.ts";
import type { Page } from "./page.ts";

export type Place = { page: Page; language: Language; root: string };

export const canonicalOf = ({ page, language, root }: Place): string =>
  `${root}${prefixOf(language)}${page.canonical ?? page.path}`;

function trailOf(place: Place) {
  const { page, language, root } = place;
  const base = `${root}${prefixOf(language)}`;
  const { parent } = page;
  const address = canonicalOf(place);
  const home = { name: language.text.name, item: `${base}/` };
  const own = { name: unmarked(page.title), item: address };
  const above = parent === undefined ? [] : [{ name: parent.title, item: `${base}${parent.path}` }];
  return [home, ...above, ...(address === home.item ? [] : [own])].map((crumb, at) => ({
    "@type": "ListItem",
    position: at + 1,
    ...crumb,
  }));
}

export function structured(place: Place) {
  const { page, language, root } = place;
  const address = canonicalOf(place);
  const publisher = { "@type": "Organization", name: "Bonk", url: BONK.site, logo: BONK.logo };
  const { name } = language.text;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": address,
        url: address,
        name: unmarked(page.title),
        description: unmarked(page.summary),
        inLanguage: language.tag,
        isPartOf: { "@type": "WebSite", "@id": `${root}/#site`, name, url: `${root}/`, publisher },
        about: {
          "@type": "SoftwareApplication",
          name: "Bonk",
          url: BONK.site,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Linux, FreeBSD, Windows, macOS, Android",
        },
      },
      { "@type": "BreadcrumbList", itemListElement: trailOf(place) },
    ],
  };
}
