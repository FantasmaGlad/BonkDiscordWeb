// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { isDeepStrictEqual } from "node:util";
import { COUNTERS } from "../contract/status.ts";
import type { Snapshot } from "./snapshot.ts";

function withoutCounters(snapshot: Snapshot): Snapshot {
  const counters: readonly string[] = COUNTERS;
  const kept = Object.entries(snapshot.status).filter(([field]) => !counters.includes(field));
  return { ...snapshot, status: Object.fromEntries(kept) as Snapshot["status"] };
}

export const sameButCounters = (one: Snapshot, other: Snapshot): boolean =>
  isDeepStrictEqual(withoutCounters(one), withoutCounters(other));
