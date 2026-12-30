// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { BOT } from "../site/links.ts";

const PATIENCE_MS = 8000;

export async function ask(address: string): Promise<string> {
  const response = await fetch(`${BOT}${address}`, {
    credentials: "omit",
    signal: AbortSignal.timeout(PATIENCE_MS),
  });
  if (!response.ok) throw new Error(`${address}: ${response.status}`);
  return response.text();
}
