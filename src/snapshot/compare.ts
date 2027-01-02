// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { setTimeout } from "node:timers/promises";
import { replaces } from "./published.ts";
import { loadSnapshot } from "./snapshot.ts";

const TRIES = 3;
const PAUSE_MS = 5000;
const PATIENCE_MS = 10_000;
const ABSENT = 404;

const [file = "snapshot.json", commit = ""] = process.argv.slice(2);
const snapshot = loadSnapshot(file);
const address = `${snapshot.service.site}/snapshot.json`;

async function ask(): Promise<unknown> {
  const response = await fetch(address, { signal: AbortSignal.timeout(PATIENCE_MS) });
  if (response.status === ABSENT) return undefined;
  if (!response.ok) throw new Error(`${address}: ${response.status}`);
  return response.json();
}

function why(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  return error.cause === undefined ? error.message : `${error.message}, ${why(error.cause)}`;
}

async function published(): Promise<unknown> {
  for (let tries = 1; tries <= TRIES; tries += 1) {
    if (tries > 1) await setTimeout(PAUSE_MS);
    try {
      return await ask();
    } catch (error) {
      console.error("the published reading is not read:", why(error));
    }
  }
  console.error(`${address} cannot be read: the site is published again, its history unchecked`);
  return undefined;
}

const reading = await published();
const changed = reading === undefined || replaces({ commit, snapshot }, reading);
console.log(`changed=${changed}`);
