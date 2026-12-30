// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { among, answer, type Content, exactly, instant, list, nullable, object } from "./shape.ts";
import { PARTS } from "./status.ts";

export const INCIDENTS = answer(
  "/api/incidents",
  object({
    schema_version: exactly(1),
    incidents: list(object({ part: among(PARTS), started: instant, ended: nullable(instant) })),
  }),
);

export type Incidents = Content<typeof INCIDENTS>;
export type Incident = Incidents["incidents"][number];
