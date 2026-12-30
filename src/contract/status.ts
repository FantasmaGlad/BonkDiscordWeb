// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import {
  answer,
  type Content,
  day,
  exactly,
  flag,
  name,
  nullable,
  object,
  positive,
  record,
  some,
  text,
  whole,
} from "./shape.ts";

export const PARTS = ["discord", "simulation", "catalog", "github", "storage"] as const;
export type Part = (typeof PARTS)[number];

const state = nullable(flag);

export const STATUS = answer(
  "/api",
  object({
    schema_version: exactly(4),
    version: text,
    bonk: text,
    sha256: object({ bot: text, bonk: text }),
    started: whole,
    uptime_seconds: whole,
    parts: object({
      discord: state,
      simulation: state,
      catalog: state,
      github: state,
      storage: state,
    } satisfies Record<Part, typeof state>),
    availability_hundredths_of_percent: nullable(whole),
    answer_ms: object({ median: nullable(whole), p99: nullable(whole) }),
    catalog: object({
      sequence: nullable(whole),
      expires: nullable(whole),
      images: nullable(whole),
      stale: nullable(whole),
    }),
    servers: whole,
    commands_all_time: whole,
    commands_since: nullable(day),
    commands_by_name: record(whole),
    usage: some(object({ id: name, hours: positive, values: some(whole) })),
  }),
);

export type Status = Content<typeof STATUS>;
export type Period = Status["usage"][number];

export const COUNTERS = [
  "uptime_seconds",
  "availability_hundredths_of_percent",
  "answer_ms",
  "servers",
  "commands_all_time",
  "commands_since",
  "commands_by_name",
  "usage",
] as const satisfies readonly (keyof Status)[];

export const takenAt = (status: Status): number => status.started + status.uptime_seconds;
