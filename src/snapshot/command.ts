// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { writeFileSync } from "node:fs";
import { setTimeout } from "node:timers/promises";
import { received } from "../contract/received.ts";
import { BOT } from "../site/links.ts";
import { collect } from "./robot.ts";

const PAUSE_MS = 1100;
const PATIENCE_MS = 30_000;

async function ask(address: string): Promise<unknown> {
  const response = await fetch(`${BOT}${address}`, { signal: AbortSignal.timeout(PATIENCE_MS) });
  if (!response.ok) throw new Error(`${BOT}${address}: ${response.status}`);
  return JSON.parse(await received(response, address));
}

const [file = "snapshot.json"] = process.argv.slice(2);
const snapshot = await collect(ask, () => setTimeout(PAUSE_MS));
writeFileSync(file, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`${file}: ${BOT}, ${snapshot.changes.publications.length} publications`);
