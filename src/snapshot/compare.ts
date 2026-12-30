// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { sameButCounters } from "./change.ts";
import { loadSnapshot, readSnapshot, type Snapshot } from "./snapshot.ts";

const PATIENCE_MS = 30_000;

async function published(site: string): Promise<Snapshot> {
  const address = `${site}/snapshot.json`;
  const response = await fetch(address, { signal: AbortSignal.timeout(PATIENCE_MS) });
  if (!response.ok) throw new Error(`${address}: ${response.status}`);
  return readSnapshot(await response.json());
}

async function changed(snapshot: Snapshot): Promise<boolean> {
  try {
    return !sameButCounters(snapshot, await published(snapshot.service.site));
  } catch (error) {
    console.error("the published reading cannot be compared:", error);
    return true;
  }
}

const [file = "snapshot.json"] = process.argv.slice(2);
console.log(`changed=${await changed(loadSnapshot(file))}`);
