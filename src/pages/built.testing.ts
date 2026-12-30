// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { documentOf } from "../site/document.tsx";
import { type Located, siteOf } from "../site/site.ts";
import { type Snapshot, sample } from "../snapshot/snapshot.ts";
import { LANGUAGES, type Language } from "../texts/languages.ts";
import { PAGES } from "./index.ts";

export type Built = Located & { html: string };

const ENTITIES: Record<string, string> = {
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#x27;": "'",
  "&amp;": "&",
};

export function built(
  snapshot: Snapshot = sample(),
  languages: readonly Language[] = LANGUAGES,
): Built[] {
  const files = { style: "/style.css", script: "/live.js" };
  const root = snapshot.service.site;
  return siteOf(snapshot, languages, PAGES).map((located) => ({
    ...located,
    html: documentOf(located, { root, languages, files }),
  }));
}

export function textOf(html: string): string[] {
  const main = html.replace(/^.*<main[^>]*>/s, "").replace(/<\/main>.*$/s, "");
  const texts = main.split(/<[^>]*>/).map((text) =>
    text
      .replace(/&(?:lt|gt|quot|amp|#x27);/g, (entity) => ENTITIES[entity] ?? entity)
      .replace(/\s+/g, " ")
      .trim(),
  );
  return texts.filter((text) => text !== "");
}
