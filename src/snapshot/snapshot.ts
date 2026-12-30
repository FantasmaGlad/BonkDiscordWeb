// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { readFileSync } from "node:fs";
import { CHANGES, type Changes } from "../contract/changes.ts";
import { CLI, type Cli } from "../contract/cli.ts";
import { EXAMPLES, type Examples } from "../contract/examples.ts";
import { INCIDENTS, type Incidents } from "../contract/incidents.ts";
import { SERVICE, type Service } from "../contract/service.ts";
import { STATUS, type Status } from "../contract/status.ts";
import { check } from "./check.ts";

export type Snapshot = {
  status: Status;
  service: Service;
  cli: Cli;
  examples: Examples;
  changes: Changes;
  incidents: Incidents;
};

export const SAMPLE = "src/snapshot/sample.json";

export function readSnapshot(value: Partial<Record<keyof Snapshot, unknown>>): Snapshot {
  const snapshot = {
    status: STATUS.read(value.status),
    service: SERVICE.read(value.service),
    cli: CLI.read(value.cli),
    examples: EXAMPLES.read(value.examples),
    changes: CHANGES.read(value.changes),
    incidents: INCIDENTS.read(value.incidents),
  };
  check(snapshot);
  return snapshot;
}

export const loadSnapshot = (file: string): Snapshot =>
  readSnapshot(JSON.parse(readFileSync(file, "utf8")));

export const sample = (): Snapshot => loadSnapshot(SAMPLE);
