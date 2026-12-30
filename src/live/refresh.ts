// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { ask } from "./ask.ts";
import { asked } from "./asked.ts";
import { reading } from "./draw/reading.ts";
import type { Settings } from "./settings.ts";
import { show } from "./show.ts";
import { VIEWS } from "./views.ts";

function rename(site: string): void {
  const heading = document.querySelector("h1")?.textContent;
  if (heading) document.title = `${heading} | ${site}`;
}

function draw(body: string, settings: Settings): void {
  try {
    const parts = VIEWS[settings.view].draw(JSON.parse(body), settings);
    show({ reading: reading(settings, "current"), ...parts });
    if (parts.title) rename(settings.name);
  } catch (error) {
    console.warn(error);
    show({ reading: reading(settings, "unknown") });
  }
}

async function read(settings: Settings): Promise<void> {
  try {
    draw(await ask(VIEWS[settings.view].address), settings);
  } catch (error) {
    console.warn(error);
    show({ reading: reading(settings, "silent") });
  }
}

export async function refresh(): Promise<void> {
  const kept = document.querySelector<HTMLElement>("[data-live]")?.dataset.live;
  if (kept === undefined) return;
  const wanted = asked(JSON.parse(kept), location.search);
  if (wanted === undefined) return;
  if ("moved" in wanted) location.replace(wanted.moved);
  else await read(wanted.settings);
}
