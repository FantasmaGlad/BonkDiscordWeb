// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { CHANGES } from "../contract/changes.ts";
import {
  answer,
  type Content,
  ContractError,
  list,
  object,
  positive,
  text,
} from "../contract/shape.ts";
import { takenAt } from "../contract/status.ts";
import { sameButCounters } from "./change.ts";
import { readSnapshot, type Snapshot } from "./snapshot.ts";

const YEAR = 365 * 24 * 3600;

const PUBLISHED = answer(
  "/snapshot.json",
  object({
    commit: text,
    changes: object({ publications: list(object({ sequence: positive })) }),
  }),
);
type Published = Content<typeof PUBLISHED>;

export type Reading = { commit: string; snapshot: Snapshot };

function known<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch (error) {
    if (!(error instanceof ContractError)) throw error;
    console.error("the published reading has another form:", error.message);
    return undefined;
  }
}

function checkHistory({ changes }: Published, { status, changes: { publications } }: Snapshot) {
  const kept = new Set(publications.map(({ sequence }) => sequence));
  const oldest = takenAt(status) - YEAR;
  const lost = changes.publications.find(
    ({ sequence }) => sequence > oldest && !kept.has(sequence),
  );
  if (lost !== undefined) {
    const expected = `the published publication ${lost.sequence}`;
    throw new ContractError(`${CHANGES.address}.publications`, expected, [...kept]);
  }
}

export function replaces({ commit, snapshot }: Reading, published: unknown): boolean {
  const trace = known(() => PUBLISHED.read(published));
  if (trace === undefined) return true;
  checkHistory(trace, snapshot);
  if (trace.commit !== commit) return true;
  const other = known(() => readSnapshot(published as object));
  return other === undefined || !sameButCounters(snapshot, other);
}
