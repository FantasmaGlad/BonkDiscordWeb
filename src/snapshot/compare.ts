// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { replaces } from "./published.ts";
import { loadSnapshot } from "./snapshot.ts";

const PATIENCE_MS = 30_000;
const ABSENT = 404;

const [file = "snapshot.json", commit = ""] = process.argv.slice(2);
const snapshot = loadSnapshot(file);
const address = `${snapshot.service.site}/snapshot.json`;
const response = await fetch(address, { signal: AbortSignal.timeout(PATIENCE_MS) });
if (!response.ok && response.status !== ABSENT) throw new Error(`${address}: ${response.status}`);
const changed = response.status === ABSENT || replaces({ commit, snapshot }, await response.json());
console.log(`changed=${changed}`);
