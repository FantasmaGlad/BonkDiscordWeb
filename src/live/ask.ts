// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { received } from "../contract/received.ts";
import { ContractError } from "../contract/shape.ts";
import { BOT } from "../site/links.ts";

const PATIENCE_MS = 8000;
const LONGEST_WAIT_S = 24 * 3600;
const TOO_MANY = 429;

export type Failure = "silent" | "limited" | "unknown";
export type Asked = { body: string } | { failure: Failure; wait: number };

function waitOf(delay: string | null): number {
  const seconds = /^\d+$/.test(delay ?? "") ? Number(delay) : 0;
  return Math.min(seconds, LONGEST_WAIT_S) * 1000;
}

export async function ask(address: string): Promise<Asked> {
  try {
    const response = await fetch(`${BOT}${address}`, {
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(PATIENCE_MS),
    });
    if (response.status === TOO_MANY) {
      return { failure: "limited", wait: waitOf(response.headers.get("retry-after")) };
    }
    if (!response.ok) throw new Error(`${address}: ${response.status}`);
    return { body: await received(response, address) };
  } catch (error) {
    console.warn(error);
    return { failure: error instanceof ContractError ? "unknown" : "silent", wait: 0 };
  }
}
