// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { CHANGES } from "../contract/changes.ts";
import { INCIDENTS } from "../contract/incidents.ts";
import type { Answer } from "../contract/shape.ts";
import { STATUS } from "../contract/status.ts";
import type { Parts } from "../site/part.ts";
import { drawAnnounced } from "./draw/announced.ts";
import { drawIncidents } from "./draw/incidents.ts";
import { drawStatus } from "./draw/status.ts";
import { drawUsage } from "./draw/usage.ts";
import { drawVersions } from "./draw/versions.ts";
import type { Settings } from "./settings.ts";

type View = { address: string; draw: (body: unknown, settings: Settings) => Parts };

const view = <T>(answer: Answer<T>, draw: (value: T, settings: Settings) => Parts): View => ({
  address: answer.address,
  draw: (body, settings) => draw(answer.read(body), settings),
});

export const VIEWS: Record<Settings["view"], View> = {
  status: view(STATUS, drawStatus),
  usage: view(STATUS, drawUsage),
  versions: view(STATUS, drawVersions),
  incidents: view(INCIDENTS, drawIncidents),
  catalog: view(CHANGES, drawAnnounced),
};
