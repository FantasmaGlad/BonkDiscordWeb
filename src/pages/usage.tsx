// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { reading } from "../live/draw/reading.ts";
import { drawUsage } from "../live/draw/usage.ts";
import { Drawn } from "../site/drawn.tsx";
import { PATHS } from "../site/links.ts";
import type { Context, Page } from "../site/page.ts";
import { named } from "../site/part.ts";

export function usagePages({ snapshot, text, live }: Context): Page[] {
  const settings = live("usage");
  const parts = { ...drawUsage(snapshot.status, settings), reading: reading(settings, "read") };
  return [{ path: PATHS.usage, ...text.usage, live: settings, body: <Drawn of={named(parts)} /> }];
}
