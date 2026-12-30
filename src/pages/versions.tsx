// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { reading } from "../live/draw/reading.ts";
import { drawVersions } from "../live/draw/versions.ts";
import { Drawn } from "../site/drawn.tsx";
import { PATHS } from "../site/links.ts";
import type { Context, Page } from "../site/page.ts";
import { named } from "../site/part.ts";

export function versionsPages({ snapshot, text, live }: Context): Page[] {
  const settings = live("versions");
  const parts = { ...drawVersions(snapshot.status, settings), reading: reading(settings, "read") };
  const body = <Drawn of={named(parts)} />;
  return [{ path: PATHS.versions, ...text.versions, live: settings, body }];
}
