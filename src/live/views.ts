// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { CHANGES } from "../contract/changes.ts";
import { INCIDENTS } from "../contract/incidents.ts";
import type { Answer } from "../contract/shape.ts";
import { STATUS, takenAt } from "../contract/status.ts";
import type { Parts } from "../site/part.ts";
import { drawAnnounced } from "./draw/announced.ts";
import { drawIncidents } from "./draw/incidents.ts";
import { drawStatus, drawUnchecked } from "./draw/status.ts";
import { drawUsage } from "./draw/usage.ts";
import { drawVersions } from "./draw/versions.ts";
import type { Settings } from "./settings.ts";

type Drawn = { parts: Parts; taken: number };
type View = {
  address: string;
  draw: (body: unknown, settings: Settings) => Drawn;
  unchecked?: (settings: Settings) => Parts;
};

const now = (): number => Date.now() / 1000;

const view = <T>(
  answer: Answer<T>,
  draw: (value: T, settings: Settings) => Parts,
  taken: (value: T) => number = now,
): View => ({
  address: answer.address,
  draw: (body, settings) => {
    const value = answer.read(body);
    return { parts: draw(value, settings), taken: taken(value) };
  },
});

export const VIEWS: Record<Settings["view"], View> = {
  status: { ...view(STATUS, drawStatus, takenAt), unchecked: drawUnchecked },
  usage: view(STATUS, drawUsage, takenAt),
  versions: view(STATUS, drawVersions, takenAt),
  incidents: view(INCIDENTS, drawIncidents),
  catalog: view(CHANGES, drawAnnounced),
};
