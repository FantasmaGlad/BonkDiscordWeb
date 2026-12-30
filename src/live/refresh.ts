// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { ask, type Failure } from "./ask.ts";
import { reading } from "./draw/reading.ts";
import type { Settings } from "./settings.ts";
import { show } from "./show.ts";
import { VIEWS } from "./views.ts";

export type Refreshed = { settings: Settings | undefined; wait: number };

function rename(site: string): void {
  const heading = document.querySelector("h1")?.textContent;
  if (heading) document.title = `${heading} | ${site}`;
}

function fail(settings: Settings, failure: Failure): Settings {
  const { unchecked } = VIEWS[settings.view];
  show({ reading: reading(settings, failure), ...unchecked?.(settings) });
  return settings;
}

function draw(body: string, settings: Settings): Settings | undefined {
  try {
    const { parts, taken } = VIEWS[settings.view].draw(JSON.parse(body), settings);
    const read = parts.reading === undefined ? { ...settings, taken } : settings;
    show({ reading: reading(read, "current"), ...parts });
    if (parts.title === undefined) return read;
    rename(settings.name);
    return undefined;
  } catch (error) {
    console.warn(error);
    return fail(settings, "unknown");
  }
}

export async function refresh(settings: Settings): Promise<Refreshed> {
  const answer = await ask(VIEWS[settings.view].address);
  return "failure" in answer
    ? { settings: fail(settings, answer.failure), wait: answer.wait }
    : { settings: draw(answer.body, settings), wait: 0 };
}
