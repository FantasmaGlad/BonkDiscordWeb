// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { asked } from "./asked.ts";
import { refresh } from "./refresh.ts";
import type { Settings } from "./settings.ts";

const EVERY_MS = 60_000;

function wantedSettings(): Settings | undefined {
  const kept = document.querySelector<HTMLElement>("[data-live]")?.dataset.live;
  const wanted = kept === undefined ? undefined : asked(JSON.parse(kept), location.search);
  if (wanted === undefined) return undefined;
  if ("settings" in wanted) return wanted.settings;
  location.replace(wanted.moved);
  return undefined;
}

export async function watch(): Promise<() => void> {
  let settings = wantedSettings();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let refusedUntil = 0;
  let asking = false;

  const next = async (): Promise<void> => {
    clearTimeout(timer);
    if (settings === undefined || asking || document.hidden) return;
    const refused = refusedUntil - Date.now();
    if (refused > 0) {
      timer = setTimeout(next, refused);
      return;
    }
    asking = true;
    const read = await refresh(settings);
    asking = false;
    settings = read.settings;
    refusedUntil = Date.now() + read.wait;
    timer = setTimeout(next, EVERY_MS);
  };

  document.addEventListener("visibilitychange", next);
  await next();
  return () => {
    settings = undefined;
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", next);
  };
}
