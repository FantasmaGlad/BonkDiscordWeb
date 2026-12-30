// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { ContractError } from "./shape.ts";

const LARGEST = 2 ** 20;

export async function received(response: Response, address: string): Promise<string> {
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = (await reader?.read()) ?? { done: true };
    if (done || value === undefined) return text + decoder.decode();
    size += value.length;
    if (size > LARGEST) {
      await reader?.cancel();
      throw new ContractError(address, `at most ${LARGEST} bytes`, size);
    }
    text += decoder.decode(value, { stream: true });
  }
}
