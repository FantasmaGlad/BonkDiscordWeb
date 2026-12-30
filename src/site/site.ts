// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { takenAt } from "../contract/status.ts";
import type { Settings } from "../live/settings.ts";
import type { Snapshot } from "../snapshot/snapshot.ts";
import { type Language, prefixOf } from "../texts/languages.ts";
import type { Context, Page, PageBuilder } from "./page.ts";

export type Located = { page: Page; language: Language; path: string };

function contextOf(snapshot: Snapshot, language: Language): Context {
  const { text, tag } = language;
  const prefix = prefixOf(language);
  const taken = takenAt(snapshot.status);
  const common = { tag, prefix, name: text.name, taken, text: text.live };
  const live = (view: Settings["view"], more: Partial<Settings> = {}): Settings => ({
    view,
    ...common,
    ...more,
  });
  return { snapshot, language, text, prefix, live };
}

export function siteOf(
  snapshot: Snapshot,
  languages: readonly Language[],
  builders: readonly PageBuilder[],
): Located[] {
  const located = languages.flatMap((language) => {
    const context = contextOf(snapshot, language);
    const pages = builders.flatMap((build) => build(context));
    return pages.map((page) => ({ page, language, path: `${context.prefix}${page.path}` }));
  });
  const paths = located.map(({ path }) => path);
  const twice = paths.find((path, at) => paths.indexOf(path) !== at);
  if (twice !== undefined) throw new Error(`two pages have the address ${twice}`);
  return located;
}
