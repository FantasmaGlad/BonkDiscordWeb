// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 FantasmaGlad

import { CHANGES, type Changes } from "../contract/changes.ts";
import { CLI } from "../contract/cli.ts";
import { EXAMPLES } from "../contract/examples.ts";
import { INCIDENTS } from "../contract/incidents.ts";
import { SERVICE } from "../contract/service.ts";
import { STATUS } from "../contract/status.ts";
import { readSnapshot, type Snapshot } from "./snapshot.ts";

export type Ask = (address: string) => Promise<unknown>;
export type Pause = () => Promise<void>;

async function everyChange(ask: Ask): Promise<Changes> {
  const first = CHANGES.read(await ask(CHANGES.address));
  const publications = [...first.publications];
  for (let page = 2; page <= first.pages; page += 1) {
    const next = CHANGES.read(await ask(`${CHANGES.address}?page=${page}`));
    publications.push(...next.publications);
  }
  return { ...first, pages: 1, publications };
}

export async function collect(ask: Ask, pause: Pause): Promise<Snapshot> {
  let asked = false;
  const paced: Ask = async (address) => {
    if (asked) await pause();
    asked = true;
    return ask(address);
  };
  return readSnapshot({
    status: await paced(STATUS.address),
    service: await paced(SERVICE.address),
    cli: await paced(CLI.address),
    examples: await paced(EXAMPLES.address),
    changes: await everyChange(paced),
    incidents: await paced(INCIDENTS.address),
  });
}
