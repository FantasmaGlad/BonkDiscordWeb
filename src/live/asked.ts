// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { publicationPath } from "../site/address.ts";
import type { Settings } from "./settings.ts";

export type Asked = { settings: Settings } | { moved: string } | undefined;

const numberIn = (query: URLSearchParams, name: string): number | undefined => {
  const value = query.get(name) ?? "";
  return /^[1-9]\d{0,14}$/.test(value) ? Number(value) : undefined;
};

export function asked(settings: Settings, search: string): Asked {
  if (settings.view !== "catalog") return { settings };
  const query = new URLSearchParams(search);
  const at = numberIn(query, "at");
  if (at === undefined) return undefined;
  if (at <= (settings.latest ?? 0)) return { moved: `${settings.prefix}${publicationPath(at)}` };
  return { settings: { ...settings, at, page: numberIn(query, "page") ?? 1 } };
}
